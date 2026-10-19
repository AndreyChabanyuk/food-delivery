export type OpsOrder = {
  id: string; status: string; totalPrice: number; restaurant: { id: string; name: string };
  orderGroup: { createdAt?: string; customerName?: string; phone?: string; street?: string; house?: string; apartment?: string | null; entrance?: string | null; comment?: string | null; paymentMethod?: string; paymentStatus?: string; deliveryMinMinutes?: number; deliveryMaxMinutes?: number } | null;
  items: { id: string; itemName: string; variantName: string; quantity: number; price: number }[];
  delivery?: { id?: string; status: string; courierId?: string | null; courier?: { user: { name: string | null; email: string } } | null } | null;
};
export type AdminData = { restaurants: { id: string; name: string; status: string; staff: { id: string; role: string; user: { name: string | null; email: string } }[] }[]; couriers: { id: string; user: { name: string | null; email: string } }[]; orders: OpsOrder[] };

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`/api/${path}`, { method, credentials: 'include', headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
  const payload = await response.json().catch(() => ({})) as { message?: string | string[] } & T;
  if (!response.ok) throw new Error(Array.isArray(payload.message) ? payload.message[0] : payload.message || 'Не удалось выполнить запрос');
  return payload;
}
export const adminApi = {
  getDashboard: () => request<AdminData>('admin/dashboard'),
  assignRestaurantStaff: (restaurantId: string, email: string, role: string) => request(`admin/restaurants/${restaurantId}/staff`, 'POST', { email, role }),
  updateRestaurantStatus: (restaurantId: string, status: string) => request(`admin/restaurants/${restaurantId}/status`, 'PATCH', { status }),
  removeRestaurantStaff: (restaurantId: string, staffId: string) => request(`admin/restaurants/${restaurantId}/staff/${staffId}`, 'DELETE'),
  registerCourier: (email: string) => request('admin/couriers', 'POST', { email }),
  deactivateCourier: (courierId: string) => request(`admin/couriers/${courierId}`, 'DELETE'),
  assignCourier: (orderId: string, courierId: string) => request(`admin/orders/${orderId}/courier`, 'POST', { courierId }),
  updateOrderStatus: (orderId: string, status: string) => request(`admin/orders/${orderId}/status`, 'PATCH', { status }),
};

export const restaurantApi = {
  getOrders: () => request<OpsOrder[]>('restaurant/orders'),
  updateOrderStatus: (orderId: string, status: string) => request(`restaurant/orders/${orderId}/status`, 'PATCH', { status }),
};

export const courierApi = {
  getDeliveries: () => request<{ id: string; status: string; order: OpsOrder }[]>('courier/deliveries'),
  updateDeliveryStatus: (deliveryId: string, status: string) => request(`courier/deliveries/${deliveryId}/status`, 'PATCH', { status }),
};
