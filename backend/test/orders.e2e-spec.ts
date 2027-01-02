import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { AuthService } from '../src/auth/auth.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { OrdersService } from '../src/orders/orders.service';
import { CatalogCacheService } from '../src/cache/catalog-cache.service';
import { OperationsService } from '../src/operations/operations.service';
import type { CreateOrderDto } from '../src/orders/dto/order.dto';

describe('Orders integration (PostgreSQL)', () => {
  const runId = randomUUID();
  const orderKeys = new Set<string>();
  const fixtureRestaurantIds: string[] = [];
  const fixtureMenuIds: string[] = [];
  const fixtureCategoryIds: string[] = [];
  const fixtureItemIds: string[] = [];
  const fixtureVariantIds: string[] = [];
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let orders: OrdersService;
  let catalogCache: CatalogCacheService;
  let operations: OperationsService;
  let variantIds: string[];
  let rollbackVariantId: string;

  function newOrderBody(): CreateOrderDto {
    const idempotencyKey = `test-${runId}-${randomUUID()}`;
    orderKeys.add(idempotencyKey);
    return {
      customerName: 'Тестовый покупатель',
      phone: '+7 999 123-45-67',
      street: 'Тестовая улица',
      house: '1',
      paymentMethod: 'CASH',
      idempotencyKey,
      items: [
        {
          variantId: variantIds[0],
          quantity: 1,
          catalogVersion: 1,
          priceSnapshot: 600,
          removedIngredients: ['Соус'],
        },
        {
          variantId: variantIds[1],
          quantity: 1,
          catalogVersion: 1,
          priceSnapshot: 500,
          removedIngredients: [],
        },
      ],
    };
  }

  function getOrderId(responseBody: unknown): string {
    if (
      typeof responseBody !== 'object' ||
      responseBody === null ||
      !('id' in responseBody) ||
      typeof responseBody.id !== 'string'
    ) {
      throw new Error('POST /orders вернул некорректный ответ');
    }
    return responseBody.id;
  }

  async function createRestaurantItem(
    suffix: string,
    restaurantName: string,
    price: number,
    deliveryMinMinutes: number,
    deliveryMaxMinutes: number,
    itemName = `Тестовое блюдо ${suffix}`,
  ): Promise<string> {
    const restaurant = await prisma.restaurant.create({
      data: {
        name: restaurantName,
        slug: `integration-${runId}-${suffix}`,
        image: '/integration-test.png',
        deliveryMinMinutes,
        deliveryMaxMinutes,
      },
      select: { id: true },
    });
    fixtureRestaurantIds.push(restaurant.id);

    const menu = await prisma.menu.create({
      data: { name: 'Тестовое меню', restaurantId: restaurant.id },
      select: { id: true },
    });
    fixtureMenuIds.push(menu.id);

    const category = await prisma.menuCategory.create({
      data: { name: 'Тестовые блюда', position: 0, menuId: menu.id },
      select: { id: true },
    });
    fixtureCategoryIds.push(category.id);

    const item = await prisma.menuItem.create({
      data: { name: itemName, categoryId: category.id },
      select: { id: true },
    });
    fixtureItemIds.push(item.id);
    await prisma.menuItemIngredient.createMany({
      data: [
        {
          menuItemId: item.id,
          name: 'Булка',
          position: 0,
          canRemove: false,
          isRequired: true,
        },
        {
          menuItemId: item.id,
          name: 'Соус',
          position: 1,
          canRemove: true,
        },
      ],
    });

    const variant = await prisma.menuItemVariant.create({
      data: { menuItemId: item.id, name: 'Стандарт', price },
      select: { id: true },
    });
    fixtureVariantIds.push(variant.id);
    return variant.id;
  }

  async function removeOrdersCreatedByTest() {
    if (!orderKeys.size) return;

    const groups = await prisma.orderGroup.findMany({
      where: { idempotencyKey: { in: [...orderKeys] } },
      select: {
        id: true,
        orders: {
          select: {
            id: true,
            items: { select: { id: true } },
          },
        },
      },
    });
    const orderIds = groups.flatMap((group) =>
      group.orders.map((order) => order.id),
    );
    const itemIds = groups.flatMap((group) =>
      group.orders.flatMap((order) => order.items.map((item) => item.id)),
    );

    if (itemIds.length) {
      await prisma.orderItemRemovedIngredient.deleteMany({
        where: { orderItemId: { in: itemIds } },
      });
      await prisma.orderItemModifier.deleteMany({
        where: { orderItemId: { in: itemIds } },
      });
      await prisma.orderItem.deleteMany({ where: { id: { in: itemIds } } });
    }
    if (orderIds.length) {
      await prisma.order.deleteMany({ where: { id: { in: orderIds } } });
    }
    if (groups.length) {
      await prisma.orderGroup.deleteMany({
        where: { id: { in: groups.map((group) => group.id) } },
      });
    }
    orderKeys.clear();
  }

  beforeAll(async () => {
    const testDatabaseUrl = process.env.TEST_DATABASE_URL;
    if (!testDatabaseUrl) {
      throw new Error(
        'Для integration-тестов укажите TEST_DATABASE_URL отдельной тестовой базы PostgreSQL.',
      );
    }

    const databaseName = decodeURIComponent(
      new URL(testDatabaseUrl).pathname.slice(1),
    );
    if (!/_test$/i.test(databaseName)) {
      throw new Error(
        'TEST_DATABASE_URL должен указывать на отдельную базу с именем, заканчивающимся на _test.',
      );
    }
    process.env.DATABASE_URL = testDatabaseUrl;

    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(AuthService)
      .useValue({})
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    await app.init();

    prisma = app.get(PrismaService);
    orders = app.get(OrdersService);
    catalogCache = app.get(CatalogCacheService);
    operations = app.get(OperationsService);
    variantIds = [
      await createRestaurantItem('one', 'Тестовый ресторан 1', 600, 20, 30),
      await createRestaurantItem('two', 'Тестовый ресторан 2', 500, 40, 55),
    ];
    rollbackVariantId = await createRestaurantItem(
      'rollback',
      'Тестовый ресторан для отката',
      400,
      20,
      30,
      `integration-rollback-${runId}`,
    );
    variantIds.push(rollbackVariantId);
  }, 60_000);

  afterEach(async () => {
    await removeOrdersCreatedByTest();
  });

  afterAll(async () => {
    if (prisma) {
      await removeOrdersCreatedByTest();
      if (fixtureVariantIds.length) {
        await prisma.menuItemVariant.deleteMany({
          where: { id: { in: fixtureVariantIds } },
        });
      }
      if (fixtureItemIds.length) {
        await prisma.menuItemIngredient.deleteMany({
          where: { menuItemId: { in: fixtureItemIds } },
        });
        await prisma.menuItem.deleteMany({
          where: { id: { in: fixtureItemIds } },
        });
      }
      if (fixtureCategoryIds.length) {
        await prisma.menuCategory.deleteMany({
          where: { id: { in: fixtureCategoryIds } },
        });
      }
      if (fixtureMenuIds.length) {
        await prisma.menu.deleteMany({ where: { id: { in: fixtureMenuIds } } });
      }
      if (fixtureRestaurantIds.length) {
        await prisma.restaurant.deleteMany({
          where: { id: { in: fixtureRestaurantIds } },
        });
      }
    }
    await app?.close();
  });

  it('creates and persists a multi-restaurant order with calculated totals and removed ingredients', async () => {
    const body = newOrderBody();

    const response = await request(app.getHttpServer())
      .post('/orders')
      .send(body)
      .expect(201);

    expect(response.body).toMatchObject({
      paymentStatus: 'NOT_REQUIRED',
      paymentConfirmationUrl: null,
    });

    const stored = await prisma.orderGroup.findUniqueOrThrow({
      where: { idempotencyKey: body.idempotencyKey },
      include: {
        orders: {
          include: {
            items: {
              include: { removedIngredients: { orderBy: { position: 'asc' } } },
            },
          },
        },
      },
    });

    expect(stored).toMatchObject({
      itemsTotal: 1100,
      deliveryFee: 130,
      totalPrice: 1230,
      deliveryMinMinutes: 40,
      deliveryMaxMinutes: 55,
    });
    expect(stored.orders).toHaveLength(2);
    expect(
      stored.orders.flatMap((order) =>
        order.items.flatMap((item) =>
          item.removedIngredients.map(({ name }) => name),
        ),
      ),
    ).toEqual(['Соус']);
  });

  it('returns the existing order for a repeated idempotency key', async () => {
    const body = newOrderBody();
    const first = await request(app.getHttpServer())
      .post('/orders')
      .send(body)
      .expect(201);
    const retry = await request(app.getHttpServer())
      .post('/orders')
      .send(body)
      .expect(201);

    expect(getOrderId(retry.body)).toBe(getOrderId(first.body));
    expect(
      await prisma.orderGroup.count({
        where: { idempotencyKey: body.idempotencyKey },
      }),
    ).toBe(1);
  });

  it('rejects a stale cart price with current and previous prices', async () => {
    const body = newOrderBody();
    body.items[0].priceSnapshot = 590;

    const response = await request(app.getHttpServer())
      .post('/orders/quote')
      .send({ items: [body.items[0]] })
      .expect(409);

    expect(response.body).toMatchObject({
      code: 'PRICE_CHANGED',
      changes: [{ previousPrice: 590, currentPrice: 600 }],
    });
    await request(app.getHttpServer()).post('/orders').send(body).expect(409);
    expect(
      await prisma.orderGroup.count({
        where: { idempotencyKey: body.idempotencyKey },
      }),
    ).toBe(0);

    body.items[0].priceSnapshot = 600;
    await request(app.getHttpServer()).post('/orders').send(body).expect(201);
    expect(
      await prisma.orderGroup.count({
        where: { idempotencyKey: body.idempotencyKey },
      }),
    ).toBe(1);
  });

  it('uses Redis for cache hits and reloads after tag invalidation', async () => {
    if (!process.env.REDIS_URL) return;
    const deadline = Date.now() + 5_000;
    while (!catalogCache.isRedisReady() && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    expect(catalogCache.isRedisReady()).toBe(true);

    const tag = `integration-cache-${runId}`;
    const load = jest
      .fn<() => Promise<{ value: number }>>()
      .mockResolvedValueOnce({ value: 1 })
      .mockResolvedValueOnce({ value: 2 });
    const key = `integration-cache:${runId}`;

    expect(await catalogCache.getOrLoad(key, [tag], 30, load)).toEqual({
      value: 1,
    });
    expect(await catalogCache.getOrLoad(key, [tag], 30, load)).toEqual({
      value: 1,
    });
    expect(load).toHaveBeenCalledTimes(1);

    await catalogCache.invalidateTags([tag]);
    expect(await catalogCache.getOrLoad(key, [tag], 30, load)).toEqual({
      value: 2,
    });
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('does not publish an in-flight stale load after its tag version changes', async () => {
    if (!process.env.REDIS_URL) return;
    const deadline = Date.now() + 5_000;
    while (!catalogCache.isRedisReady() && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    expect(catalogCache.isRedisReady()).toBe(true);

    let markStarted!: () => void;
    let releaseFirstLoad!: () => void;
    const started = new Promise<void>((resolve) => {
      markStarted = resolve;
    });
    const blocked = new Promise<void>((resolve) => {
      releaseFirstLoad = resolve;
    });
    const load = jest
      .fn<() => Promise<{ value: string }>>()
      .mockImplementationOnce(async () => {
        markStarted();
        await blocked;
        return { value: 'stale' };
      })
      .mockResolvedValueOnce({ value: 'fresh' });

    const tag = `integration-race-${runId}`;
    const pending = catalogCache.getOrLoad(
      `integration-race:${runId}`,
      [tag],
      30,
      load,
    );
    await started;
    await catalogCache.invalidateTags([tag]);
    releaseFirstLoad();

    await expect(pending).resolves.toEqual({ value: 'fresh' });
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('writes cache invalidation to the outbox in the same restaurant update transaction', async () => {
    const restaurantId = fixtureRestaurantIds[0];
    const restaurant = await prisma.restaurant.findUniqueOrThrow({
      where: { id: restaurantId },
      select: { slug: true, status: true },
    });
    const nextStatus = restaurant.status === 'OPEN' ? 'CLOSED' : 'OPEN';

    try {
      await operations.updateRestaurantStatus(restaurantId, nextStatus);

      const event = await prisma.outboxEvent.findFirstOrThrow({
        where: {
          eventType: 'CATALOG_INVALIDATE',
          tags: { has: `restaurant:${restaurant.slug}` },
        },
        orderBy: { createdAt: 'desc' },
      });
      expect(event.tags).toEqual(
        expect.arrayContaining(['restaurants', 'categories', 'catalog-search']),
      );
    } finally {
      await prisma.restaurant.update({
        where: { id: restaurantId },
        data: { status: restaurant.status },
      });
    }
  });

  it('returns the same order when requests with the same idempotency key race', async () => {
    const body = newOrderBody();
    const sendOrder = () =>
      request(app.getHttpServer()).post('/orders').send(body);

    const [first, second] = await Promise.all([sendOrder(), sendOrder()]);

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
    expect(getOrderId(second.body)).toBe(getOrderId(first.body));
    expect(
      await prisma.orderGroup.count({
        where: { idempotencyKey: body.idempotencyKey },
      }),
    ).toBe(1);
  });

  it('rolls back every nested order record when a database constraint fails', async () => {
    const body = newOrderBody();
    body.items[0].variantId = rollbackVariantId;
    body.items[0].priceSnapshot = 400;

    await prisma.$executeRaw`ALTER TABLE "OrderItem" DROP CONSTRAINT IF EXISTS "test_order_item_rollback"`;
    await prisma.$executeRaw`ALTER TABLE "OrderItem" ADD CONSTRAINT "test_order_item_rollback" CHECK ("itemName" NOT LIKE 'integration-rollback-%')`;
    try {
      await expect(orders.create(body)).rejects.toBeDefined();
      expect(
        await prisma.orderGroup.findUnique({
          where: { idempotencyKey: body.idempotencyKey },
        }),
      ).toBeNull();
    } finally {
      await prisma.$executeRaw`ALTER TABLE "OrderItem" DROP CONSTRAINT IF EXISTS "test_order_item_rollback"`;
    }
  });
});
