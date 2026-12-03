import {
  DeliveryStatus,
  OrderStatus,
  RestaurantStaffRole,
} from '@prisma/client';

export function canRestaurantTransition(
  current: OrderStatus,
  next: OrderStatus,
  role?: RestaurantStaffRole,
): boolean {
  if (current === OrderStatus.PENDING && next === OrderStatus.ACCEPTED)
    return role === undefined || role === RestaurantStaffRole.MANAGER;
  if (current === OrderStatus.PENDING && next === OrderStatus.CANCELLED)
    return role === undefined || role === RestaurantStaffRole.MANAGER;
  if (current === OrderStatus.ACCEPTED && next === OrderStatus.PREPARING)
    return role === undefined || role === RestaurantStaffRole.KITCHEN;
  if (current === OrderStatus.PREPARING && next === OrderStatus.READY)
    return role === undefined || role === RestaurantStaffRole.KITCHEN;
  if (current === OrderStatus.ACCEPTED && next === OrderStatus.CANCELLED)
    return role === undefined || role === RestaurantStaffRole.MANAGER;
  if (current === OrderStatus.PREPARING && next === OrderStatus.CANCELLED)
    return role === undefined || role === RestaurantStaffRole.MANAGER;
  return false;
}

export function canCourierDeliveryTransition(
  current: DeliveryStatus,
  next: DeliveryStatus,
): boolean {
  return (
    (current === DeliveryStatus.ASSIGNED && next === DeliveryStatus.ACCEPTED) ||
    (current === DeliveryStatus.ACCEPTED &&
      next === DeliveryStatus.PICKED_UP) ||
    (current === DeliveryStatus.PICKED_UP && next === DeliveryStatus.DELIVERED)
  );
}
