import type { MenuTasteProfile } from '@/shared/types/catalog-search.types';

export type OpsOrder = {
  id: string; status: string; totalPrice: number; restaurant: { id: string; name: string; latitude?: number | null; longitude?: number | null };
  orderGroup: { createdAt?: string; customerName?: string; phone?: string; street?: string; house?: string; apartment?: string | null; entrance?: string | null; latitude?: number | null; longitude?: number | null; comment?: string | null; paymentMethod?: string; paymentStatus?: string; deliveryMinMinutes?: number; deliveryMaxMinutes?: number } | null;
  items: { id: string; itemName: string; variantName: string; quantity: number; price: number; removedIngredients: { name: string }[] }[];
  kitchenIssues?: { id: string; reason: string; createdAt: string; reportedBy?: { name: string | null; email: string } | null }[];
  delivery?: { id?: string; status: string; courierId?: string | null; courier?: { user: { name: string | null; email: string } } | null } | null;
};
export type CourierDelivery = {
  id: string;
  status: string;
  createdAt?: string;
  deliveredAt?: string | null;
  courier?: {
    latitude: number | null;
    longitude: number | null;
    locationUpdatedAt: string | null;
    transport: CourierTransport;
  } | null;
  order: OpsOrder;
};
export type RestaurantWorkspace = {
  role: 'MANAGER' | 'KITCHEN';
  restaurant: {
    id: string;
    name: string;
    status: string;
    restaurantHours: { id: string; dayOfWeek: number; openTime: string; closeTime: string }[];
  };
};
export type ManagedMenuItem = {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  isActive: boolean;
  tasteProfile: MenuTasteProfile;
  catalogVersion: number;
  ingredients: {
    id: string;
    name: string;
    isRequired: boolean;
    canRemove: boolean;
    position: number;
    gramsPerReferenceServing: number;
    proteinPerReferenceServing: number;
    fatPerReferenceServing: number;
    carbsPerReferenceServing: number;
    caloriesPerReferenceServing: number;
    nutritionIsEstimate: boolean;
  }[];
  variants: { id: string; name: string; price: number }[];
};
export type ManagedMenu = {
  id: string;
  name: string;
  categories: {
    id: string;
    name: string;
    position: number;
    items: ManagedMenuItem[];
  }[];
};
export type UpdateMenuItemInput = {
  catalogVersion: number;
  name: string;
  description: string;
  isActive: boolean;
  tasteProfile: ManagedMenuItem['tasteProfile'];
  ingredients: Omit<ManagedMenuItem['ingredients'][number], 'id'>[];
  variants: { id: string; name: string; price: number }[];
};
export type KitchenWorkspace = {
  role: 'KITCHEN';
  restaurant: { id: string; name: string };
};
export type AdminReview = { id: string; rating: number; text: string | null; createdAt: string; user: { name: string | null } };
export type AdminData = {
  restaurants: { id: string; name: string; status: string; rating: number | null; ratingCount: number; latitude: number | null; longitude: number | null; reviews: AdminReview[]; staff: { id: string; role: string; user: { name: string | null; email: string } }[] }[];
  couriers: { id: string; isOnline: boolean; rating: number | null; ratingCount: number; latitude: number | null; longitude: number | null; locationUpdatedAt: string | null; reviews: AdminReview[]; user: { name: string | null; email: string; courierApplication: { fullName: string; phone: string } | null } }[];
  orders: OpsOrder[];
  courierApplications: CourierApplication[];
};
export type CourierTransport = 'FOOT' | 'BICYCLE' | 'SCOOTER' | 'CAR';
export type CourierApplication = {
  id: string;
  fullName: string;
  phone: string;
  city: string;
  transport: CourierTransport;
  experience: string | null;
  comment: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  user?: { email: string };
};
export type CourierApplicationStatus = {
  application: CourierApplication | null;
  isCourier: boolean;
};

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
  updateRestaurantLocation: (restaurantId: string, latitude: number, longitude: number) => request(`admin/restaurants/${restaurantId}/location`, 'PATCH', { latitude, longitude }),
  reviewCourierApplication: (applicationId: string, status: 'APPROVED' | 'REJECTED') => request(`admin/courier-applications/${applicationId}`, 'PATCH', { status }),
  removeRestaurantStaff: (restaurantId: string, staffId: string) => request(`admin/restaurants/${restaurantId}/staff/${staffId}`, 'DELETE'),
  registerCourier: (email: string) => request('admin/couriers', 'POST', { email }),
  deactivateCourier: (courierId: string) => request(`admin/couriers/${courierId}`, 'DELETE'),
  assignCourier: (orderId: string, courierId: string) => request(`admin/orders/${orderId}/courier`, 'POST', { courierId }),
  updateOrderStatus: (orderId: string, status: string) => request(`admin/orders/${orderId}/status`, 'PATCH', { status }),
};

export const restaurantApi = {
  getOrders: () => request<OpsOrder[]>('restaurant/orders'),
  getWorkspace: () => request<RestaurantWorkspace[]>('restaurant/workspace'),
  getMenu: (restaurantId: string) => request<ManagedMenu[]>(`restaurant/${restaurantId}/menu`),
  updateMenuItem: (restaurantId: string, itemId: string, body: UpdateMenuItemInput) => request<ManagedMenuItem>(`restaurant/${restaurantId}/menu-items/${itemId}`, 'PATCH', body),
  updateOrderStatus: (orderId: string, status: string) => request(`restaurant/orders/${orderId}/status`, 'PATCH', { status }),
  resolveKitchenIssue: (orderId: string, decision: 'CONTINUE' | 'CANCEL', note?: string) => request(`restaurant/orders/${orderId}/kitchen-issue`, 'PATCH', { decision, note }),
  updateStatus: (restaurantId: string, status: string) => request(`restaurant/${restaurantId}/status`, 'PATCH', { status }),
  updateHours: (restaurantId: string, hours: { dayOfWeek: number; openTime: string; closeTime: string }[]) => request(`restaurant/${restaurantId}/hours`, 'PUT', { hours }),
};

export const kitchenApi = {
  getWorkspace: () => request<KitchenWorkspace[]>('kitchen/workspace'),
  getOrders: () => request<OpsOrder[]>('kitchen/orders'),
  updateOrderStatus: (orderId: string, status: string) => request(`kitchen/orders/${orderId}/status`, 'PATCH', { status }),
  reportIssue: (orderId: string, reason: string) => request(`kitchen/orders/${orderId}/issues`, 'POST', { reason }),
};

export const courierApi = {
  getApplication: () => request<CourierApplicationStatus>('courier/application'),
  submitApplication: (body: Omit<CourierApplication, 'id' | 'status' | 'createdAt' | 'user'>) => request<CourierApplication>('courier/application', 'POST', body),
  getStatus: () => request<{ isOnline: boolean }>('courier/status'),
  getDeliveries: () => request<CourierDelivery[]>('courier/deliveries'),
  getDeliveryHistory: () => request<CourierDelivery[]>('courier/deliveries/history'),
  updateAvailability: (isOnline: boolean, latitude: number, longitude: number) => request<{ isOnline: boolean }>('courier/availability', 'PATCH', { isOnline, latitude, longitude }),
  updateLocation: (latitude: number, longitude: number) => request('courier/location', 'PATCH', { latitude, longitude }),
  declineDelivery: (deliveryId: string) => request(`courier/deliveries/${deliveryId}/decline`, 'PATCH'),
  updateDeliveryStatus: (deliveryId: string, status: string) => request(`courier/deliveries/${deliveryId}/status`, 'PATCH', { status }),
};
