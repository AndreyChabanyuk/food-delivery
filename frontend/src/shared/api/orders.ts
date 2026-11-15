export type OrderDraftItem = { variantId: string; quantity: number }
export type OrderQuote = {
  restaurants: Array<{
    restaurantId: string
    restaurantName: string
    subtotal: number
    deliveryMinMinutes: number
    deliveryMaxMinutes: number
    items: Array<{ variantId: string; quantity: number; price: number; name: string; variantName: string }>
  }>
  itemsTotal: number
  deliveryFee: number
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
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/orders${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  const body = await response.json().catch(() => ({})) as { message?: string | string[] } & T
  if (!response.ok) {
    const message = Array.isArray(body.message) ? body.message[0] : body.message
    throw new Error(message ?? 'Не удалось оформить заказ')
  }
  return body
}

export function getOrderQuote(items: OrderDraftItem[]) {
  return request<OrderQuote>('/quote', { method: 'POST', body: JSON.stringify({ items }) })
}

export function createOrder(order: CreateOrderInput) {
  return request<{ id: string; paymentConfirmationUrl?: string | null; paymentStatus?: string }>('', { method: 'POST', body: JSON.stringify(order) })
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
  itemsTotal: number
  deliveryFee: number
  totalPrice: number
  deliveryMinMinutes: number
  deliveryMaxMinutes: number
  paymentMethod: 'CASH' | 'CARD_ON_DELIVERY' | 'ONLINE'
  paymentStatus: 'NOT_REQUIRED' | 'PENDING' | 'PAID' | 'FAILED'
  orders: Array<{
    id: string
    totalPrice: number
    status: 'PENDING' | 'ACCEPTED' | 'PREPARING' | 'READY' | 'DELIVERING' | 'COMPLETED' | 'CANCELLED'
    restaurant: { id: string; name: string }
    items: Array<{
      id: string
      itemName: string
      variantName: string
      quantity: number
      price: number
    }>
  }>
}

export function getOrderPaymentStatus(id: string) {
  return request<OrderPaymentStatus>(`/${encodeURIComponent(id)}/payment-status`)
}

export function getMyOrders() {
  return request<MyOrder[]>('/my')
}
