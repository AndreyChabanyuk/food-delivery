'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getMyOrderNotifications,
  getMyOrders,
  markOrderNotificationRead,
  repeatOrder,
  submitCourierReview,
  submitRestaurantReview,
  type MyOrder,
  type OrderNotification,
} from '@/shared/api/orders'
import { useCartStore } from '@/features/cart/store/cart.store'
import OrderTrackingMap from './OrderTrackingMap'
import { formatRubles } from '@/utils/formatRubles'
import { DeliveryChat } from '@/features/chat/components/DeliveryChat'

type OrderTab = 'active' | 'past'
type RestaurantOrder = MyOrder['orders'][number]

const activeStatuses = new Set(['PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'DELIVERING'])

const statusLabels: Record<RestaurantOrder['status'], string> = {
  PENDING: 'Ожидает подтверждения',
  ACCEPTED: 'Принят рестораном',
  PREPARING: 'Готовится',
  READY: 'Готов, ожидает курьера',
  DELIVERING: 'В пути',
  COMPLETED: 'Доставлен',
  CANCELLED: 'Отменён',
}

const notificationLabels: Record<OrderNotification['type'], string> = {
  ORDER_ACCEPTED: 'Ресторан принял заказ',
  ORDER_PREPARING: 'Заказ начали готовить',
  ORDER_READY: 'Заказ готов, ищем курьера',
  ORDER_CANCELLED: 'Ресторан отменил заказ',
  COURIER_ACCEPTED: 'Курьер назначен и принял доставку',
  ORDER_PICKED_UP: 'Курьер забрал заказ',
  ORDER_DELIVERED: 'Заказ доставлен',
}

const statusStyles: Record<RestaurantOrder['status'], string> = {
  PENDING: 'bg-amber-50 text-amber-800',
  ACCEPTED: 'bg-indigo-50 text-indigo-800',
  PREPARING: 'bg-red-50 text-red-800',
  READY: 'bg-green-50 text-green-800',
  DELIVERING: 'bg-sky-50 text-sky-800',
  COMPLETED: 'bg-emerald-50 text-emerald-800',
  CANCELLED: 'bg-rose-50 text-rose-800',
}

function isActiveOrder(order: MyOrder) {
  return order.paymentStatus === 'PENDING' || order.orders.some(({ status }) => activeStatuses.has(status))
}

function paymentLabel(order: MyOrder) {
  if (order.paymentMethod === 'ONLINE') {
    if (order.paymentStatus === 'PAID') return 'Оплачено онлайн'
    if (order.paymentStatus === 'FAILED') return 'Онлайн-оплата не прошла'
    return 'Ожидает онлайн-оплаты'
  }
  return order.paymentMethod === 'CASH' ? 'Наличными курьеру' : 'Картой курьеру'
}

function formatOrderDate(value: string) {
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
  }).format(new Date(value))
}

function courierShortName(name: string | null) {
  return name?.trim().split(/\s+/)[0] || 'Курьер'
}

function getAddress(order: MyOrder) {
  return [
    `${order.street}, дом ${order.house}`,
    order.apartment ? `кв. ${order.apartment}` : null,
    order.entrance ? `подъезд ${order.entrance}` : null,
  ].filter(Boolean).join(', ')
}

function OrderUpdates({ notifications }: { notifications: OrderNotification[] }) {
  if (!notifications.length) return null

  return (
    <div className="mt-4 rounded-xl border border-gray-200 bg-white p-3">
      <h4 className="text-sm font-semibold text-secondBackground">История статусов этого заказа</h4>
      <ol className="mt-2 space-y-2">
        {notifications.map((notification) => (
          <li key={notification.id} className={`flex items-start justify-between gap-3 rounded-lg px-3 py-2 text-sm ${notification.readAt ? 'bg-gray-50 text-gray-600' : 'bg-orange-50 text-gray-800'}`}>
            <span className="font-medium">{notificationLabels[notification.type]}</span>
            <time className="shrink-0 text-xs text-gray-500">{formatOrderDate(notification.createdAt)}</time>
          </li>
        ))}
      </ol>
    </div>
  )
}

function ReviewForm({
  label,
  onSubmit,
}: {
  label: string
  onSubmit: (rating: number, text: string) => Promise<void>
}) {
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [pending, setPending] = useState(false)

  async function submit() {
    setPending(true)
    setError('')
    try {
      await onSubmit(rating, text.trim())
      setSaved(true)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось сохранить отзыв')
    } finally {
      setPending(false)
    }
  }

  if (saved) return <p className="text-sm font-medium text-green-700">Спасибо за отзыв!</p>

  return (
    <div className="mt-3 rounded-xl bg-gray-50 p-3">
      <p className="text-sm font-semibold">Оцените: {label}</p>
      <div className="mt-2 flex gap-1" role="radiogroup" aria-label={`Оценка: ${label}`}>
        {[1, 2, 3, 4, 5].map((value) => (
          <button key={value} type="button" role="radio" aria-checked={rating === value}
            onClick={() => setRating(value)} className={`cursor-pointer rounded px-2 py-1 text-lg ${value <= rating ? 'text-amber-500' : 'text-gray-300'}`}>
            ★
          </button>
        ))}
      </div>
      <textarea value={text} onChange={(event) => setText(event.target.value)} maxLength={1000}
        placeholder="Комментарий необязателен" className="mt-2 min-h-16 w-full rounded-lg border border-gray-200 bg-white p-2 text-sm" />
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      <button type="button" disabled={pending} onClick={() => void submit()}
        className="mt-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
        {pending ? 'Сохраняем…' : 'Отправить отзыв'}
      </button>
    </div>
  )
}

function OrderCard({ order, notifications, onOpenDetails, onRepeat, isRepeating }: { order: MyOrder; notifications: OrderNotification[]; onOpenDetails: () => void; onRepeat: (order: MyOrder) => void; isRepeating: boolean }) {
  const [expanded, setExpanded] = useState(false)
  const detailsId = `order-details-${order.id}`
  const address = getAddress(order)
  const queryClient = useQueryClient()

  return (
    <article id={`order-${order.id}`} className="scroll-mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="flex flex-wrap items-start justify-between gap-3 p-4 sm:p-5">
        <div>
          <p className="font-semibold text-secondBackground">Заказ №{order.id.slice(-8).toUpperCase()}</p>
          <p className="mt-1 text-sm text-gray-500">{formatOrderDate(order.createdAt)}</p>
        </div>
        <p className="text-lg font-bold text-secondBackground">{formatRubles(order.totalPrice)}</p>
      </div>

      <div className="space-y-3 border-t border-gray-100 px-4 py-4 sm:px-5">
        <p className="text-sm text-gray-600">{paymentLabel(order)}</p>
        {isActiveOrder(order) && <p className="text-sm text-gray-600">Ориентировочная доставка: {order.deliveryMinMinutes}–{order.deliveryMaxMinutes} мин. после оформления</p>}
        <div className="space-y-2">
          {order.orders.map((restaurantOrder) => (
            <div key={restaurantOrder.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-medium text-secondBackground">{restaurantOrder.restaurant.name}</span>
              <span className={`rounded-full px-2.5 py-1 text-sm font-medium ${statusStyles[restaurantOrder.status]}`}>
                {statusLabels[restaurantOrder.status]}
              </span>
            </div>
          ))}
        </div>
        <button type="button" aria-expanded={expanded} aria-controls={detailsId} onClick={() => { if (!expanded) onOpenDetails(); setExpanded((value) => !value) }}
          className="rounded-lg py-1 text-sm font-semibold text-orange-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500">
          {expanded ? 'Скрыть детали' : 'Состав и детали заказа'}
        </button>
      </div>

      {expanded && (
        <div id={detailsId} className="space-y-5 border-t border-gray-100 bg-gray-50/70 px-4 py-4 sm:px-5">
          {order.orders.map((restaurantOrder) => {
            const delivery = restaurantOrder.delivery
            const courier = delivery?.courier
            const tracking = courier && delivery && (delivery.status === 'ACCEPTED' || delivery.status === 'PICKED_UP') &&
              courier?.latitude !== null && courier?.latitude !== undefined &&
              courier.longitude !== null && courier.longitude !== undefined &&
              order.latitude !== null && order.latitude !== undefined &&
              order.longitude !== null && order.longitude !== undefined &&
              restaurantOrder.restaurant.latitude !== null && restaurantOrder.restaurant.longitude !== null &&
              {
                courier: { latitude: courier.latitude, longitude: courier.longitude },
                restaurant: { latitude: restaurantOrder.restaurant.latitude, longitude: restaurantOrder.restaurant.longitude },
                destination: { latitude: order.latitude, longitude: order.longitude },
                pickedUp: delivery.status === 'PICKED_UP',
              }
            return (
              <section key={restaurantOrder.id} className="border-b border-gray-200 pb-4 last:border-0 last:pb-0">
                <div className="mb-2 flex justify-between gap-3 text-sm font-semibold text-secondBackground">
                  <h3>{restaurantOrder.restaurant.name}</h3>
                  <span>{formatRubles(restaurantOrder.totalPrice)}</span>
                </div>
                <ul className="space-y-2">
                  {restaurantOrder.items.map((item) => (
                    <li key={item.id} className="flex justify-between gap-3 text-sm text-gray-600">
                      <span className="min-w-0">{item.itemName} · {item.variantName} × {item.quantity}{item.removedIngredients.length > 0 && <span className="block text-orange-800">Без: {item.removedIngredients.map(({ name }) => name).join(', ')}</span>}</span>
                      <span className="shrink-0">{formatRubles(item.price)}</span>
                    </li>
                  ))}
                </ul>
                <OrderUpdates notifications={notifications.filter(({ orderId }) => orderId === restaurantOrder.id)} />
                {courier && delivery && (
                  <div className="mt-3 rounded-xl border border-gray-200 bg-white p-3 text-sm">
                    <p className="font-semibold">{courier.name || 'Курьер'} · Курьер{courier.ratingCount ? ` · ★ ${courier.rating?.toFixed(1)} (${courier.ratingCount})` : ''}</p>
                    {courier.phone && <p className="mt-1 text-gray-600">Телефон: <a className="text-orange-700 underline" href={`tel:${courier.phone}`}>{courier.phone}</a></p>}
                    <p className="mt-1 text-gray-600">{delivery.status === 'PICKED_UP' ? 'Уже забрал заказ и едет к вам.' : delivery.status === 'DELIVERED' ? 'Доставка завершена.' : 'Принял доставку и направляется в ресторан.'}</p>
                    {tracking && (
                      <OrderTrackingMap
                        courier={tracking.courier} restaurant={tracking.restaurant} destination={tracking.destination}
                        courierName={courierShortName(courier.name)} courierTransport={courier.transport} pickedUp={tracking.pickedUp}
                      />
                    )}
                    {(delivery.status === 'ACCEPTED' || delivery.status === 'PICKED_UP') && !tracking && <p className="mt-2 text-xs text-gray-500">Карта появится, когда курьер передаст актуальное местоположение.</p>}
                    {courier.review && <p className="mt-2 text-sm text-gray-600">Ваша оценка курьера: {courier.review.rating}/5{courier.review.text ? ` · ${courier.review.text}` : ''}</p>}
                    {delivery.id && <DeliveryChat deliveryId={delivery.id} readOnly={delivery.status === 'DELIVERED' || delivery.status === 'CANCELLED'} />}
                  </div>
                )}
                {restaurantOrder.status === 'COMPLETED' && !restaurantOrder.review && (
                  <ReviewForm label={restaurantOrder.restaurant.name} onSubmit={async (rating, text) => {
                    await submitRestaurantReview(restaurantOrder.id, rating, text || undefined)
                    await Promise.all([
                      queryClient.invalidateQueries({ queryKey: ['myOrders'] }),
                      queryClient.invalidateQueries({ queryKey: ['restaurants'] }),
                    ])
                  }} />
                )}
                {restaurantOrder.review && <p className="mt-3 text-sm text-gray-600">Ваша оценка ресторана: {restaurantOrder.review.rating}/5{restaurantOrder.review.text ? ` · ${restaurantOrder.review.text}` : ''}</p>}
                {delivery?.status === 'DELIVERED' && courier && !courier.review && (
                  <ReviewForm label={`курьера ${courierShortName(courier.name)}`} onSubmit={async (rating, text) => {
                    await submitCourierReview(restaurantOrder.id, rating, text || undefined)
                    await queryClient.invalidateQueries({ queryKey: ['myOrders'] })
                  }} />
                )}
              </section>
            )
          })}
          <dl className="grid gap-2 border-t border-gray-200 pt-3 text-sm sm:grid-cols-[8rem_minmax(0,1fr)]">
            <dt className="text-gray-500">Адрес доставки</dt><dd className="break-words font-medium text-secondBackground">{address}</dd>
            <dt className="text-gray-500">Получатель</dt><dd className="break-words font-medium text-secondBackground">{order.customerName}, {order.phone}</dd>
            <dt className="text-gray-500">Блюда</dt><dd className="font-medium text-secondBackground">{formatRubles(order.itemsTotal)}</dd>
            {order.discountAmount > 0 && <><dt className="text-green-700">Промокод {order.promoCode}</dt><dd className="font-medium text-green-700">−{formatRubles(order.discountAmount)}</dd></>}
            <dt className="text-gray-500">Доставка</dt><dd className="font-medium text-secondBackground">{order.deliveryFee ? formatRubles(order.deliveryFee) : 'Бесплатно'}</dd>
          </dl>
        </div>
      )}

      {!isActiveOrder(order) && <div className="border-t border-gray-100 px-4 py-3 sm:px-5"><button type="button" disabled={isRepeating} onClick={() => onRepeat(order)} className="cursor-pointer rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-wait disabled:opacity-60">{isRepeating ? 'Добавляем…' : 'Повторить заказ'}</button></div>}
    </article>
  )
}

export default function OrderHistory() {
  const [tab, setTab] = useState<OrderTab>('active')
  const [repeatMessage, setRepeatMessage] = useState('')
  const addItems = useCartStore((state) => state.addItems)
  const queryClient = useQueryClient()
  const { data: orders = [], isPending, isError, refetch } = useQuery({
    queryKey: ['myOrders'], queryFn: getMyOrders, staleTime: 30_000,
    refetchOnMount: 'always', refetchInterval: (query) => query.state.data?.some(isActiveOrder) ? 15_000 : false, retry: false,
  })
  const { data: notifications = [] } = useQuery({
    queryKey: ['myOrderNotifications'], queryFn: getMyOrderNotifications,
    staleTime: 10_000, refetchInterval: 15_000, retry: false,
  })
  const markNotificationsRead = useMutation({
    mutationFn: (ids: string[]) => Promise.all(ids.map(markOrderNotificationRead)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['myOrderNotifications'] }),
  })
  const repeatMutation = useMutation({
    mutationFn: repeatOrder,
    onSuccess: (result) => {
      addItems(result.items)
      setRepeatMessage(result.unavailable.length
        ? `Доступные позиции добавлены. Сейчас недоступны: ${result.unavailable.join(', ')}`
        : 'Актуальные позиции заказа добавлены в корзину.')
    },
    onError: (cause) => setRepeatMessage(cause instanceof Error ? cause.message : 'Не удалось повторить заказ'),
  })
  const activeOrders = orders.filter(isActiveOrder)
  const pastOrders = orders.filter((order) => !isActiveOrder(order))
  const visibleOrders = tab === 'active' ? activeOrders : pastOrders

  return (
    <section className="space-y-4" aria-label="История заказов">
      {repeatMessage && <p role="status" className="rounded-xl bg-orange-50 p-3 text-sm text-orange-800">{repeatMessage}</p>}
      <div className="flex gap-2 border-b border-gray-100 pb-3">
        <button type="button" aria-pressed={tab === 'active'} onClick={() => setTab('active')} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${tab === 'active' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Активные <span className="ml-1">{activeOrders.length}</span></button>
        <button type="button" aria-pressed={tab === 'past'} onClick={() => setTab('past')} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${tab === 'past' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Прошлые <span className="ml-1">{pastOrders.length}</span></button>
      </div>
      {isPending ? <p className="py-10 text-center text-sm text-gray-500">Загружаем заказы…</p> : isError ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-5 text-center"><p className="text-sm text-red-700">Не удалось загрузить заказы.</p><button type="button" onClick={() => void refetch()} className="mt-3 text-sm font-semibold text-red-800 underline underline-offset-4">Попробовать ещё раз</button></div>
      ) : visibleOrders.length ? (
        <div className="space-y-3">{visibleOrders.map((order) => <OrderCard key={order.id} order={order} notifications={notifications.filter(({ orderGroupId }) => orderGroupId === order.id)} onOpenDetails={() => { const unreadIds = notifications.filter(({ orderGroupId, readAt }) => orderGroupId === order.id && !readAt).map(({ id }) => id); if (unreadIds.length) markNotificationsRead.mutate(unreadIds) }} isRepeating={repeatMutation.isPending} onRepeat={(selected) => { setRepeatMessage(''); repeatMutation.mutate(selected.id) }} />)}</div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/70 px-5 py-10 text-center"><h2 className="font-semibold text-secondBackground">{tab === 'active' ? 'Нет активных заказов' : 'История пока пуста'}</h2><p className="mt-2 text-sm text-gray-500">{tab === 'active' ? 'Новые заказы появятся здесь.' : 'Завершённые и отменённые заказы будут здесь.'}</p></div>
      )}
    </section>
  )
}
