import { BadRequestException, ConflictException } from '@nestjs/common';
import {
  Prisma,
  RestaurantStatus,
  type MenuItem,
  type MenuItemIngredient,
  type MenuItemVariant,
  type Restaurant,
} from '@prisma/client';
import { describe, expect, it, jest } from '@jest/globals';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateOrderDto, OrderLineDto } from './dto/order.dto';
import { OrdersService } from './orders.service';

type VariantFixture = Pick<MenuItemVariant, 'id' | 'name' | 'price'> & {
  menuItem: Pick<MenuItem, 'name' | 'catalogVersion'> & {
    ingredients: Array<Pick<MenuItemIngredient, 'name' | 'canRemove'>>;
    category: {
      menu: {
        restaurant: Pick<
          Restaurant,
          'id' | 'name' | 'status' | 'deliveryMinMinutes' | 'deliveryMaxMinutes'
        >;
      };
    };
  };
};

function makePrismaMock(overrides: object): PrismaService {
  // Keep the service's runtime shape without constructing a client or opening a DB connection.
  return Object.assign(
    Object.create(PrismaService.prototype) as PrismaService,
    overrides,
  );
}

function makeVariant(overrides: Partial<VariantFixture> = {}): VariantFixture {
  return {
    id: 'variant-1',
    name: 'Стандарт',
    price: 500,
    menuItem: {
      name: 'Бургер',
      catalogVersion: 1,
      ingredients: [
        { name: 'Булка', canRemove: false },
        { name: 'Соус', canRemove: true },
      ],
      category: {
        menu: {
          restaurant: {
            id: 'restaurant-1',
            name: 'Ресторан 1',
            status: RestaurantStatus.OPEN,
            deliveryMinMinutes: 20,
            deliveryMaxMinutes: 30,
          },
        },
      },
    },
    ...overrides,
  };
}

function makeService(variants: VariantFixture[]) {
  const findMany = jest
    .fn<() => Promise<VariantFixture[]>>()
    .mockResolvedValue(variants);
  const prisma = makePrismaMock({ menuItemVariant: { findMany } });

  return new OrdersService(prisma);
}

function makeLine(overrides: Partial<OrderLineDto> = {}): OrderLineDto {
  return {
    variantId: 'variant-1',
    quantity: 1,
    catalogVersion: 1,
    priceSnapshot: 500,
    removedIngredients: [],
    ...overrides,
  };
}

describe('OrdersService.quote', () => {
  it.each([
    { itemsTotal: 1000, expectedFee: 199 },
    { itemsTotal: 1001, expectedFee: 130 },
    { itemsTotal: 1499, expectedFee: 130 },
    { itemsTotal: 1500, expectedFee: 0 },
  ])(
    'uses the expected delivery fee for an item subtotal of $itemsTotal ₽',
    async ({ itemsTotal, expectedFee }) => {
      const service = makeService([makeVariant({ price: itemsTotal })]);

      const quote = await service.quote([
        makeLine({ priceSnapshot: itemsTotal }),
      ]);

      expect(quote.itemsTotal).toBe(itemsTotal);
      expect(quote.deliveryFee).toBe(expectedFee);
      expect(quote.total).toBe(itemsTotal + expectedFee);
    },
  );

  it('charges delivery once for a multi-restaurant cart and uses the longest ETA', async () => {
    const first = makeVariant({ price: 600 });
    const second = makeVariant({
      id: 'variant-2',
      price: 500,
      menuItem: {
        ...makeVariant().menuItem,
        category: {
          menu: {
            restaurant: {
              id: 'restaurant-2',
              name: 'Ресторан 2',
              status: 'OPEN',
              deliveryMinMinutes: 40,
              deliveryMaxMinutes: 55,
            },
          },
        },
      },
    });
    const service = makeService([first, second]);

    const quote = await service.quote([
      makeLine({ variantId: first.id, priceSnapshot: first.price }),
      makeLine({ variantId: second.id, priceSnapshot: second.price }),
    ]);

    expect(quote.restaurants).toHaveLength(2);
    expect(quote.itemsTotal).toBe(1100);
    expect(quote.deliveryFee).toBe(130);
    expect(quote.deliveryMinMinutes).toBe(40);
    expect(quote.deliveryMaxMinutes).toBe(55);
  });

  it('combines duplicate lines with the same variant and ingredient choices', async () => {
    const service = makeService([makeVariant()]);

    const quote = await service.quote([
      makeLine({ quantity: 1, removedIngredients: ['Соус'] }),
      makeLine({ quantity: 2, removedIngredients: ['Соус'] }),
    ]);

    expect(quote.restaurants[0].items).toHaveLength(1);
    expect(quote.restaurants[0].items[0].quantity).toBe(3);
    expect(quote.itemsTotal).toBe(1500);
  });

  it('returns a structured conflict when the price snapshot is stale', async () => {
    const service = makeService([makeVariant()]);

    try {
      await service.quote([makeLine({ priceSnapshot: 450 })]);
      throw new Error('Expected PRICE_CHANGED conflict');
    } catch (error) {
      expect(error).toBeInstanceOf(ConflictException);
      expect((error as ConflictException).getResponse()).toMatchObject({
        code: 'PRICE_CHANGED',
        changes: [{ previousPrice: 450, currentPrice: 500 }],
      });
    }
  });

  it('rejects a line whose menu version is stale when the price is unchanged', async () => {
    const service = makeService([makeVariant()]);

    await expect(
      service.quote([makeLine({ catalogVersion: 2 })]),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('rejects removal of a required ingredient', async () => {
    const service = makeService([makeVariant()]);

    await expect(
      service.quote([makeLine({ removedIngredients: ['Булка'] })]),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects unavailable restaurants and invalid quantities', async () => {
    const closed = makeVariant({
      menuItem: {
        ...makeVariant().menuItem,
        category: {
          menu: {
            restaurant: {
              ...makeVariant().menuItem.category.menu.restaurant,
              status: RestaurantStatus.CLOSED,
            },
          },
        },
      },
    });

    await expect(
      makeService([closed]).quote([makeLine()]),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      makeService([makeVariant()]).quote([makeLine({ quantity: 51 })]),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});

describe('OrdersService.create idempotency', () => {
  it('returns the order created by a concurrent request after a unique-key conflict', async () => {
    const existing = {
      id: 'order-group-existing',
      paymentMethod: 'CASH' as const,
      paymentStatus: 'NOT_REQUIRED' as const,
      paymentConfirmationUrl: null,
    };
    const findUnique = jest
      .fn<() => Promise<typeof existing | null>>()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(existing);
    const uniqueConstraintError = new Prisma.PrismaClientKnownRequestError(
      'Duplicate idempotency key',
      { code: 'P2002', clientVersion: '7.9.1' },
    );
    const transaction = jest
      .fn<() => Promise<never>>()
      .mockRejectedValue(uniqueConstraintError);
    const prisma = makePrismaMock({
      orderGroup: { findUnique },
      $transaction: transaction,
    });
    const service = new OrdersService(prisma);
    const body: CreateOrderDto = {
      customerName: 'Тестовый покупатель',
      phone: '+7 999 123-45-67',
      street: 'Тестовая улица',
      house: '1',
      paymentMethod: 'CASH',
      idempotencyKey: 'test-idempotency-key',
      items: [makeLine()],
    };

    await expect(service.create(body)).resolves.toMatchObject({
      id: existing.id,
      paymentStatus: existing.paymentStatus,
      paymentConfirmationUrl: existing.paymentConfirmationUrl,
    });
    expect(findUnique).toHaveBeenCalledTimes(2);
  });
});
