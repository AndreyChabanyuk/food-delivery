import {
  DeliveryStatus,
  OrderStatus,
  RestaurantStaffRole,
} from '@prisma/client';
import {
  canCourierDeliveryTransition,
  canRestaurantTransition,
} from './order-status.policy';

describe('canRestaurantTransition', () => {
  const transitions: Array<
    [OrderStatus, OrderStatus, RestaurantStaffRole | undefined, boolean]
  > = [
    [
      OrderStatus.PENDING,
      OrderStatus.ACCEPTED,
      RestaurantStaffRole.MANAGER,
      true,
    ],
    [
      OrderStatus.PENDING,
      OrderStatus.CANCELLED,
      RestaurantStaffRole.MANAGER,
      true,
    ],
    [
      OrderStatus.ACCEPTED,
      OrderStatus.PREPARING,
      RestaurantStaffRole.KITCHEN,
      true,
    ],
    [
      OrderStatus.PREPARING,
      OrderStatus.READY,
      RestaurantStaffRole.KITCHEN,
      true,
    ],
    [
      OrderStatus.ACCEPTED,
      OrderStatus.CANCELLED,
      RestaurantStaffRole.MANAGER,
      true,
    ],
    [
      OrderStatus.PREPARING,
      OrderStatus.CANCELLED,
      RestaurantStaffRole.MANAGER,
      true,
    ],
    [
      OrderStatus.PENDING,
      OrderStatus.ACCEPTED,
      RestaurantStaffRole.KITCHEN,
      false,
    ],
    [
      OrderStatus.ACCEPTED,
      OrderStatus.PREPARING,
      RestaurantStaffRole.MANAGER,
      false,
    ],
    [
      OrderStatus.PREPARING,
      OrderStatus.READY,
      RestaurantStaffRole.MANAGER,
      false,
    ],
    [
      OrderStatus.PENDING,
      OrderStatus.READY,
      RestaurantStaffRole.KITCHEN,
      false,
    ],
    [
      OrderStatus.COMPLETED,
      OrderStatus.CANCELLED,
      RestaurantStaffRole.MANAGER,
      false,
    ],
  ];

  it.each(transitions)(
    'from %s to %s for %s -> %s',
    (current, next, role, expected) => {
      expect(canRestaurantTransition(current, next, role)).toBe(expected);
    },
  );

  it('allows system-level callers only for explicitly supported transitions', () => {
    expect(
      canRestaurantTransition(OrderStatus.PENDING, OrderStatus.ACCEPTED),
    ).toBe(true);
    expect(
      canRestaurantTransition(OrderStatus.PENDING, OrderStatus.READY),
    ).toBe(false);
  });
});

describe('canCourierDeliveryTransition', () => {
  const transitions: Array<[DeliveryStatus, DeliveryStatus, boolean]> = [
    [DeliveryStatus.ASSIGNED, DeliveryStatus.ACCEPTED, true],
    [DeliveryStatus.ACCEPTED, DeliveryStatus.PICKED_UP, true],
    [DeliveryStatus.PICKED_UP, DeliveryStatus.DELIVERED, true],
    [DeliveryStatus.ASSIGNED, DeliveryStatus.PICKED_UP, false],
    [DeliveryStatus.ACCEPTED, DeliveryStatus.DELIVERED, false],
    [DeliveryStatus.DELIVERED, DeliveryStatus.CANCELLED, false],
    [DeliveryStatus.CANCELLED, DeliveryStatus.ACCEPTED, false],
  ];

  it.each(transitions)('from %s to %s -> %s', (current, next, expected) => {
    expect(canCourierDeliveryTransition(current, next)).toBe(expected);
  });
});
