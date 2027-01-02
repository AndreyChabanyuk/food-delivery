export type OrderDraftItem = {
  variantId: string
  quantity: number
  catalogVersion: number
  priceSnapshot: number
  removedIngredients: string[]
}
export type PriceChange = {
  variantId: string
  name: string
  variantName: string
  quantity: number
  previousPrice: number
  currentPrice: number
  catalogVersion: number
}

export class OrderApiError extends Error {
  constructor(
    message: string,
    readonly code?: string,
    readonly changes: PriceChange[] = [],
  ) {
    super(message)
    this.name = 'OrderApiError'
  }
}
export type OrderQuote = {
  restaurants: Array<{
    restaurantId: string
    restaurantName: string
    subtotal: number
    deliveryMinMinutes: number
    deliveryMaxMinutes: number
    items: Array<{
      variantId: string
      quantity: number
      price: number
      name: string
      variantName: string
      removedIngredients: string[]
    }>
  }>
  itemsTotal: number
  deliveryFee: number
  promoCode: string | null
  discountAmount: number
  total: number
  deliveryMinMinutes: number
  deliveryMaxMinutes: number
  onlinePaymentEnabled: boolean
}
export type CreateOrderInput = {
  items: OrderDraftItem[]
  customerName: string
  phone: string
  street: string
  house: string
  latitude?: number
  longitude?: number
  apartment?: string
  entrance?: string
  comment?: string
  paymentMethod: 'CASH' | 'CARD_ON_DELIVERY' | 'ONLINE'
  idempotencyKey: string
  promoCode?: string
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/orders${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  const body = (await response.json().catch(() => ({}))) as {
    message?: string | string[]
    code?: string
    changes?: PriceChange[]
  } & T
  if (!response.ok) {
    const message = Array.isArray(body.message) ? body.message[0] : body.message
    throw new OrderApiError(message ?? 'Не удалось оформить заказ', body.code, body.changes ?? [])
  }
  return body
}

export function getOrderQuote(items: OrderDraftItem[], options?: { promoCode?: string; phone?: string }) {
  return request<OrderQuote>('/quote', {
    method: 'POST',
    body: JSON.stringify({ items, ...options }),
  })
}

export function createOrder(order: CreateOrderInput) {
  return request<{
    id: string
    paymentConfirmationUrl?: string | null
    paymentStatus?: string
    paymentStatusToken?: string
  }>('', { method: 'POST', body: JSON.stringify(order) })
}

export type OrderPaymentStatus = {
  id: string
  paymentMethod: 'CASH' | 'CARD_ON_DELIVERY' | 'ONLINE'
  paymentStatus: 'NOT_REQUIRED' | 'PENDING' | 'PAID' | 'FAILED'
  totalPrice: number
}

export type MyOrder = {
  id: string
  createdAt: string
  customerName: string
  phone: string
  street: string
  house: string
  apartment: string | null
  entrance: string | null
  latitude: number | null
  longitude: number | null
  itemsTotal: number
  deliveryFee: number
  promoCode: string | null
  discountAmount: number
  totalPrice: number
  deliveryMinMinutes: number
  deliveryMaxMinutes: number
  paymentMethod: 'CASH' | 'CARD_ON_DELIVERY' | 'ONLINE'
  paymentStatus: 'NOT_REQUIRED' | 'PENDING' | 'PAID' | 'FAILED'
  orders: Array<{
    id: string
    totalPrice: number
    status: 'PENDING' | 'ACCEPTED' | 'PREPARING' | 'READY' | 'DELIVERING' | 'COMPLETED' | 'CANCELLED'
    restaurant: {
      id: string
      name: string
      latitude: number | null
      longitude: number | null
    }
    review: {
      id: string
      rating: number
      text: string | null
      createdAt: string
    } | null
    delivery: {
      id: string
      status: 'UNASSIGNED' | 'ASSIGNED' | 'ACCEPTED' | 'PICKED_UP' | 'DELIVERED' | 'CANCELLED'
      pickedUpAt: string | null
      deliveredAt: string | null
      courier: {
        id: string
        transport: 'FOOT' | 'BICYCLE' | 'SCOOTER' | 'CAR'
        name: string | null
        phone: string | null
        avatarUrl: string | null
        rating: number | null
        ratingCount: number
        latitude: number | null
        longitude: number | null
        locationUpdatedAt: string | null
        review: { id: string; rating: number; text: string | null } | null
      } | null
    } | null
    items: Array<{
      id: string
      variantId: string
      itemName: string
      variantName: string
      quantity: number
      price: number
      removedIngredients: { name: string }[]
    }>
  }>
}

export type OrderNotification = {
  id: string
  orderGroupId: string
  orderId: string
  deliveryId: string | null
  type:
    | 'ORDER_ACCEPTED'
    | 'ORDER_PREPARING'
    | 'ORDER_READY'
    | 'ORDER_CANCELLED'
    | 'COURIER_ACCEPTED'
    | 'ORDER_PICKED_UP'
    | 'ORDER_DELIVERED'
  createdAt: string
  readAt: string | null
  order: { restaurant: { name: string } }
}

export type RepeatOrderResult = {
  items: Array<{
    variantId: string
    quantity: number
    modifiers: string[]
    removedIngredients: string[]
    catalogVersion: number
    price: number
    name: string
    variantName: string
    image: string | null
  }>
  unavailable: string[]
}

export function repeatOrder(orderGroupId: string) {
  return request<RepeatOrderResult>(`/${encodeURIComponent(orderGroupId)}/repeat`, { method: 'POST' })
}

export function getMyOrderNotifications() {
  return request<OrderNotification[]>('/notifications')
}

export function markOrderNotificationRead(id: string) {
  return request<{ success: boolean }>(`/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' })
}

export function markAllOrderNotificationsRead() {
  return request<{ success: boolean }>('/notifications/read-all', {
    method: 'PATCH',
  })
}

export function submitRestaurantReview(orderId: string, rating: number, text?: string) {
  return request<{
    id: string
    rating: number
    text: string | null
    createdAt: string
  }>(`/${encodeURIComponent(orderId)}/reviews/restaurant`, {
    method: 'POST',
    body: JSON.stringify({ rating, text }),
  })
}

export function submitCourierReview(orderId: string, rating: number, text?: string) {
  return request<{
    id: string
    rating: number
    text: string | null
    createdAt: string
  }>(`/${encodeURIComponent(orderId)}/reviews/courier`, {
    method: 'POST',
    body: JSON.stringify({ rating, text }),
  })
}

export function getOrderPaymentStatus(id: string) {
  const token = typeof window === 'undefined' ? null : sessionStorage.getItem(`payment-status:${id}`)
  return request<OrderPaymentStatus>(`/${encodeURIComponent(id)}/payment-status`, {
    headers: token ? { 'X-Payment-Status-Token': token } : undefined,
  }).then((status) => {
    if (typeof window !== 'undefined' && (status.paymentStatus === 'PAID' || status.paymentStatus === 'FAILED')) {
      sessionStorage.removeItem(`payment-status:${id}`)
    }
    return status
  })
}

export function getMyOrders() {
  return request<MyOrder[]>('/my')
}
