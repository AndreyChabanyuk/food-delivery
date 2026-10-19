'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getMyOrders, type MyOrder } from '@/shared/api/orders'
import { formatRubles } from '@/utils/formatRubles'

type OrderTab = 'active' | 'past'

const activeStatuses = new Set(['PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'DELIVERING'])

const statusLabels: Record<MyOrder['orders'][number]['status'], string> = {
  PENDING: 'Ожидает подтверждения',
  ACCEPTED: 'Принят',
  PREPARING: 'Готовится',
  READY: 'Готов к выдаче',
  DELIVERING: 'В пути',
  COMPLETED: 'Доставлен',
  CANCELLED: 'Отменён',
}

function isActiveOrder(order: MyOrder) {
  return order.paymentStatus === 'PENDING' || order.orders.some(({ status }) => activeStatuses.has(status))
}

function paymentLabel(order: MyOrder) {
  if (order.paymentMethod === 'ONLINE') {
    if (order.paymentStatus === 'PAID') return 'Картой онлайн · оплачено'
    if (order.paymentStatus === 'FAILED') return 'Картой онлайн · не оплачено'
    return 'Картой онлайн · ожидает оплаты'
  }
  return order.paymentMethod === 'CASH' ? 'Наличными курьеру' : 'Картой курьеру'
}

function formatOrderDate(value: string) {
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function OrderCard({ order }: { order: MyOrder }) {
  const [expanded, setExpanded] = useState(false)
  const detailsId = `order-details-${order.id}`
  const address = [
    `${order.street}, дом ${order.house}`,
    order.apartment ? `кв. ${order.apartment}` : null,
    order.entrance ? `подъезд ${order.entrance}` : null,
  ].filter(Boolean).join(', ')

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="flex flex-wrap items-start justify-between gap-3 p-4 sm:p-5">
        <div>
          <p className="font-semibold text-secondBackground">Заказ №{order.id.slice(-8).toUpperCase()}</p>
          <p className="mt-1 text-sm text-gray-500">{formatOrderDate(order.createdAt)}</p>
        </div>
        <p className="text-lg font-bold text-secondBackground">{formatRubles(order.totalPrice)}</p>
      </div>

      <div className="space-y-3 border-t border-gray-100 px-4 py-4 sm:px-5">
        <p className="text-sm text-gray-600">
          {paymentLabel(order)}
        </p>
        {isActiveOrder(order) && (
          <p className="text-sm text-gray-600">
            Ориентировочная доставка: {order.deliveryMinMinutes}–{order.deliveryMaxMinutes} мин. после оформления
          </p>
        )}
        <div className="space-y-2">
          {order.orders.map((restaurantOrder) => (
            <div key={restaurantOrder.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-medium text-secondBackground">{restaurantOrder.restaurant.name}</span>
              <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${restaurantOrder.status === 'CANCELLED' ? 'bg-red-50 text-red-700' : restaurantOrder.status === 'COMPLETED' ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'}`}>
                {statusLabels[restaurantOrder.status]}
              </span>
            </div>
          ))}
        </div>
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => setExpanded((value) => !value)}
          className="rounded-lg py-1 text-sm font-semibold text-orange-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
        >
          {expanded ? 'Скрыть детали' : 'Состав и детали заказа'}
        </button>
      </div>

      {expanded && (
        <div id={detailsId} className="space-y-4 border-t border-gray-100 bg-gray-50/70 px-4 py-4 sm:px-5">
          {order.orders.map((restaurantOrder) => (
            <section key={restaurantOrder.id}>
              <div className="mb-2 flex justify-between gap-3 text-sm font-semibold text-secondBackground">
                <h3>{restaurantOrder.restaurant.name}</h3>
                <span>{formatRubles(restaurantOrder.totalPrice)}</span>
              </div>
              <ul className="space-y-2">
                {restaurantOrder.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3 text-sm text-gray-600">
                    <span className="min-w-0">{item.itemName} · {item.variantName} × {item.quantity}</span>
                    <span className="shrink-0">{formatRubles(item.price)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <dl className="grid gap-2 border-t border-gray-200 pt-3 text-sm sm:grid-cols-[8rem_minmax(0,1fr)]">
            <dt className="text-gray-500">Адрес доставки</dt>
            <dd className="break-words font-medium text-secondBackground">{address}</dd>
            <dt className="text-gray-500">Получатель</dt>
            <dd className="break-words font-medium text-secondBackground">{order.customerName}, {order.phone}</dd>
            <dt className="text-gray-500">Блюда</dt>
            <dd className="font-medium text-secondBackground">{formatRubles(order.itemsTotal)}</dd>
            <dt className="text-gray-500">Доставка</dt>
            <dd className="font-medium text-secondBackground">{order.deliveryFee ? formatRubles(order.deliveryFee) : 'Бесплатно'}</dd>
          </dl>
        </div>
      )}
    </article>
  )
}

export default function OrderHistory() {
  const [tab, setTab] = useState<OrderTab>('active')
  const { data: orders = [], isPending, isError, refetch } = useQuery({
    queryKey: ['myOrders'],
    queryFn: getMyOrders,
    staleTime: 30_000,
    refetchOnMount: 'always',
    refetchInterval: (query) => query.state.data?.some(isActiveOrder) ? 15_000 : false,
    retry: false,
  })
  const activeOrders = orders.filter(isActiveOrder)
  const pastOrders = orders.filter((order) => !isActiveOrder(order))
  const visibleOrders = tab === 'active' ? activeOrders : pastOrders

  return (
    <section className="space-y-4" aria-label="История заказов">
      <div className="flex gap-2 border-b border-gray-100 pb-3">
        <button type="button" aria-pressed={tab === 'active'} onClick={() => setTab('active')} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${tab === 'active' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
          Активные <span className="ml-1">{activeOrders.length}</span>
        </button>
        <button type="button" aria-pressed={tab === 'past'} onClick={() => setTab('past')} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${tab === 'past' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
          Прошлые <span className="ml-1">{pastOrders.length}</span>
        </button>
      </div>

      {isPending ? (
        <p className="py-10 text-center text-sm text-gray-500">Загружаем заказы…</p>
      ) : isError ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-5 text-center">
          <p className="text-sm text-red-700">Не удалось загрузить заказы.</p>
          <button type="button" onClick={() => void refetch()} className="mt-3 text-sm font-semibold text-red-800 underline underline-offset-4">Попробовать ещё раз</button>
        </div>
      ) : visibleOrders.length ? (
        <div className="space-y-3">
          {visibleOrders.map((order) => <OrderCard key={order.id} order={order} />)}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/70 px-5 py-10 text-center">
          <h2 className="font-semibold text-secondBackground">{tab === 'active' ? 'Нет активных заказов' : 'История пока пуста'}</h2>
          <p className="mt-2 text-sm text-gray-500">{tab === 'active' ? 'Новые заказы появятся здесь.' : 'Завершённые и отменённые заказы будут здесь.'}</p>
        </div>
      )}
    </section>
  )
}
