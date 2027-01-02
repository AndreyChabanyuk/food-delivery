import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CartDto, CartLineDto } from './dto/cart.dto';

const cartItemInclude = {
  variant: {
    include: {
      menuItem: { select: { name: true, image: true } },
    },
  },
} satisfies Prisma.CartItemInclude;

type CanonicalCartItem = {
  variantId: string;
  quantity: number;
  modifiers: string[];
  removedIngredients: string[];
  catalogVersion: number;
  priceSnapshot: number;
  price: number;
  name: string;
  variantName: string;
  image: string | null;
};

function normalizeNames(values?: string[] | null) {
  return [
    ...new Set((values ?? []).map((value) => value.trim()).filter(Boolean)),
  ].sort();
}

function getItemKey(variantId: string, modifiers: string[]) {
  return JSON.stringify([variantId, modifiers]);
}

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async get(userId: string) {
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: { items: { include: cartItemInclude, orderBy: { id: 'asc' } } },
    });
    return (cart?.items ?? []).map((item) => this.toCanonicalItem(item));
  }

  async merge(userId: string, body: CartDto) {
    const incoming = this.normalizeLines(body.items);
    await this.ensureVariantsExist(incoming);

    await this.prisma.$transaction(async (tx) => {
      const cart = await tx.cart.upsert({
        where: { userId },
        create: { userId },
        update: {},
        select: { id: true },
      });
      for (const item of incoming) {
        const existing = await tx.cartItem.findUnique({
          where: { cartId_itemKey: { cartId: cart.id, itemKey: item.itemKey } },
          select: { quantity: true },
        });
        if ((existing?.quantity ?? 0) + item.quantity > 50) {
          throw new BadRequestException(
            'В корзине можно указать не больше 50 штук одного блюда',
          );
        }
        await tx.cartItem.upsert({
          where: { cartId_itemKey: { cartId: cart.id, itemKey: item.itemKey } },
          create: {
            cartId: cart.id,
            variantId: item.variantId,
            itemKey: item.itemKey,
            quantity: item.quantity,
            modifiers: item.modifiers,
            removedIngredients: item.removedIngredients,
            catalogVersion: item.catalogVersion,
            priceSnapshot: item.priceSnapshot,
          },
          update: { quantity: { increment: item.quantity } },
        });
      }
    });
    return this.get(userId);
  }

  async replace(userId: string, body: CartDto) {
    const items = this.normalizeLines(body.items);
    await this.ensureVariantsExist(items);

    await this.prisma.$transaction(async (tx) => {
      const cart = await tx.cart.upsert({
        where: { userId },
        create: { userId },
        update: {},
        select: { id: true },
      });
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      if (items.length) {
        await tx.cartItem.createMany({
          data: items.map((item) => ({
            cartId: cart.id,
            variantId: item.variantId,
            itemKey: item.itemKey,
            quantity: item.quantity,
            modifiers: item.modifiers,
            removedIngredients: item.removedIngredients,
            catalogVersion: item.catalogVersion,
            priceSnapshot: item.priceSnapshot,
          })),
        });
      }
    });
    return this.get(userId);
  }

  private normalizeLines(items: CartLineDto[]) {
    const normalized = new Map<
      string,
      {
        variantId: string;
        itemKey: string;
        quantity: number;
        modifiers: string[];
        removedIngredients: string[];
        catalogVersion: number;
        priceSnapshot?: number;
      }
    >();
    for (const item of items) {
      const modifiers = normalizeNames(item.modifiers);
      const removedIngredients = normalizeNames(item.removedIngredients);
      const catalogVersion = item.catalogVersion ?? 1;
      const itemKey = JSON.stringify([
        getItemKey(item.variantId, modifiers),
        removedIngredients,
        catalogVersion,
      ]);
      const existing = normalized.get(itemKey);
      const quantity = (existing?.quantity ?? 0) + item.quantity;
      if (quantity > 50) {
        throw new BadRequestException(
          'В корзине можно указать не больше 50 штук одного блюда',
        );
      }
      normalized.set(itemKey, {
        variantId: item.variantId,
        itemKey,
        quantity,
        modifiers,
        removedIngredients,
        catalogVersion,
        priceSnapshot: item.priceSnapshot,
      });
    }
    return [...normalized.values()];
  }

  private async ensureVariantsExist(
    items: Array<{ variantId: string; priceSnapshot?: number }>,
  ) {
    if (!items.length) return;
    const ids = [...new Set(items.map(({ variantId }) => variantId))];
    const variants = await this.prisma.menuItemVariant.findMany({
      where: { id: { in: ids } },
      select: { id: true, price: true },
    });
    if (variants.length !== ids.length) {
      throw new BadRequestException(
        'Одно или несколько блюд больше недоступны',
      );
    }
    const currentPrices = new Map(variants.map(({ id, price }) => [id, price]));
    for (const item of items)
      item.priceSnapshot ??= currentPrices.get(item.variantId)!;
  }

  private toCanonicalItem(
    item: Prisma.CartItemGetPayload<{ include: typeof cartItemInclude }>,
  ): CanonicalCartItem {
    return {
      variantId: item.variantId,
      quantity: item.quantity,
      modifiers: item.modifiers,
      removedIngredients: item.removedIngredients,
      catalogVersion: item.catalogVersion,
      priceSnapshot: item.priceSnapshot,
      price: item.priceSnapshot,
      name: item.variant.menuItem.name,
      variantName: item.variant.name,
      image: item.variant.menuItem.image,
    };
  }
}
