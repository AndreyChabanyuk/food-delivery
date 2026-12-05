'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useCurrentUser } from '@/features/auth/api/useCurrentUser'
import { useCartStore } from '@/features/cart/store/cart.store'
import { useDeliveryAddressStore } from '@/features/location/store/location.store'
import DeliveryAddressModal from '@/features/location/components/DeliveryAddressModal'
import type { Coordinates } from '@/features/location/types/location.types'
import { createOrder, getOrderPaymentStatus, getOrderQuote, type OrderPaymentStatus, type OrderQuote } from '@/shared/api/orders'
import { getRussianPhoneDigits, russianPhoneSchema } from '@/shared/validation/phone'
import PhoneInput from '@/shared/ui/PhoneInput'
import { formatRubles } from '@/utils/formatRubles'
import { PENDING_PROMO_CODE_STORAGE_KEY } from '@/shared/constants/promotions'

type FormState = {
  customerName: string
  phone: string
  street: string
  house: string
  apartment: string
  entrance: string
  comment: string
  paymentMethod: 'CASH' | 'CARD_ON_DELIVERY' | 'ONLINE'
}

const blankForm: FormState = {
  customerName: '', phone: '', street: '', house: '', apartment: '', entrance: '', comment: '', paymentMethod: 'CARD_ON_DELIVERY',
}

export default function CheckoutPage() {
  const items = useCartStore((state) => state.items)
  const clearCart = useCartStore((state) => state.clearCart)
  const { data: user, isFetched: isUserFetched } = useCurrentUser()
  const deliveryAddress = useDeliveryAddressStore((state) => state.address)
  const [form, setForm] = useState(blankForm)
  const [deliveryCoordinates, setDeliveryCoordinates] = useState<Coordinates | null>(null)
  const [addressModalOpen, setAddressModalOpen] = useState(false)
  const [quote, setQuote] = useState<OrderQuote | null>(null)
  const [loadingQuote, setLoadingQuote] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [phoneError, setPhoneError] = useState('')
  const [completedOrderId, setCompletedOrderId] = useState('')
  const [quoteError, setQuoteError] = useState('')
  const [promoInput, setPromoInput] = useState('')
  const [appliedPromoCode, setAppliedPromoCode] = useState('')
  const [promoError, setPromoError] = useState('')
  const [paymentReturn, setPaymentReturn] = useState<{ orderId: string; status: OrderPaymentStatus['paymentStatus'] | 'CHECKING' } | null>(null)

  const draftItems = useMemo(() => items.map(({ variantId, quantity, catalogVersion, removedIngredients }) => ({ variantId, quantity, catalogVersion: catalogVersion ?? 1, removedIngredients: removedIngredients ?? [] })), [items])

  useEffect(() => {
    const savedPromoCode = window.localStorage.getItem(PENDING_PROMO_CODE_STORAGE_KEY)
    if (savedPromoCode) {
      setPromoInput(savedPromoCode)
      setAppliedPromoCode(savedPromoCode)
    }
  }, [])

  useEffect(() => {
    if (user) {
      setForm((current) => ({ ...current, customerName: current.customerName || user.name || '', phone: current.phone || getRussianPhoneDigits(user.phone) }))
    }
  }, [user])

  useEffect(() => {
    if (!deliveryAddress) return
    setForm((current) => ({
      ...current,
      street: [deliveryAddress.city, deliveryAddress.street].filter(Boolean).join(', '),
      house: deliveryAddress.house,
    }))
    setDeliveryCoordinates({ latitude: deliveryAddress.latitude, longitude: deliveryAddress.longitude })
  }, [deliveryAddress])

  useEffect(() => {
    let active = true
    if (!draftItems.length) {
      setQuote(null)
      setQuoteError('')
      return
    }
    if (appliedPromoCode && !isUserFetched) {
      setQuote(null)
      setLoadingQuote(true)
      return () => { active = false }
    }
    setLoadingQuote(true)
    setQuoteError('')
    const timer = window.setTimeout(() => {
      getOrderQuote(draftItems, {
        promoCode: appliedPromoCode || undefined,
        phone: appliedPromoCode ? form.phone : undefined,
      })
        .then((value) => { if (active) setQuote(value) })
        .catch((reason: unknown) => { if (active) setQuoteError(reason instanceof Error ? reason.message : 'Не удалось рассчитать стоимость') })
        .finally(() => { if (active) setLoadingQuote(false) })
    }, 200)
    return () => { active = false; window.clearTimeout(timer) }
  }, [draftItems, appliedPromoCode, form.phone, isUserFetched])

  useEffect(() => {
    const orderId = new URLSearchParams(window.location.search).get('orderId')
    if (!orderId) return

    let active = true
    let timer: number | undefined
    setPaymentReturn({ orderId, status: 'CHECKING' })

    const refreshStatus = async () => {
      try {
        const result = await getOrderPaymentStatus(orderId)
        if (!active) return
        if (result.paymentStatus === 'PAID') {
          setPaymentReturn({ orderId, status: 'PAID' })
          clearCart()
        } else if (result.paymentStatus === 'FAILED') {
          setPaymentReturn({ orderId, status: 'FAILED' })
        } else {
          setPaymentReturn({ orderId, status: 'PENDING' })
          timer = window.setTimeout(refreshStatus, 3000)
        }
      } catch {
        if (!active) return
        setPaymentReturn({ orderId, status: 'PENDING' })
        timer = window.setTimeout(refreshStatus, 5000)
      }
    }

    void refreshStatus()
    return () => {
      active = false
      if (timer) window.clearTimeout(timer)
    }
  }, [clearCart])

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
    if (key === 'street' || key === 'house') setDeliveryCoordinates(null)
  }

  function applyPromoCode() {
    const code = promoInput.trim().toUpperCase()
    if (!code) {
      setPromoError('Введите промокод')
      return
    }
    if (!user) {
      setPromoError('Войдите в аккаунт, чтобы использовать промокод')
      return
    }
    setPromoError('')
    setAppliedPromoCode(code)
    window.localStorage.setItem(PENDING_PROMO_CODE_STORAGE_KEY, code)
  }

  function removePromoCode() {
    setPromoInput('')
    setAppliedPromoCode('')
    setPromoError('')
    window.localStorage.removeItem(PENDING_PROMO_CODE_STORAGE_KEY)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const phoneValidation = russianPhoneSchema.safeParse(form.phone)
    if (!phoneValidation.success) {
      setPhoneError(phoneValidation.error.issues[0]?.message ?? 'Введите корректный номер телефона')
      return
    }
    setPhoneError('')
    setSubmitting(true)
    try {
      const order = await createOrder({
        ...form,
        ...(deliveryCoordinates ?? {}),
        items: draftItems,
        idempotencyKey: crypto.randomUUID(),
        ...(appliedPromoCode ? { promoCode: appliedPromoCode } : {}),
      })
      if (form.paymentMethod === 'ONLINE' && order.paymentConfirmationUrl) {
        if (order.paymentStatusToken) {
          window.sessionStorage.setItem(`payment-status:${order.id}`, order.paymentStatusToken)
        }
        window.location.assign(order.paymentConfirmationUrl)
        return
      }
      setCompletedOrderId(order.id)
      clearCart()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось оформить заказ')
    } finally {
      setSubmitting(false)
    }
  }

  if (paymentReturn) {
    const paid = paymentReturn.status === 'PAID'
    const failed = paymentReturn.status === 'FAILED'
    return <section className="mx-auto max-w-2xl rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm sm:p-12">
      <h1 className="text-3xl font-bold">{paid ? 'Оплата прошла' : failed ? 'Оплата не завершена' : 'Проверяем оплату'}</h1>
      <p className="mt-3 text-gray-600">Заказ: <span className="font-semibold text-gray-900">{paymentReturn.orderId}</span></p>
      <p className="mt-2 text-gray-600">{paid ? 'Заказ передан ресторанам.' : failed ? 'Платёж не подтверждён. Можно вернуться в корзину и оформить заказ снова.' : 'Обычно это занимает несколько секунд.'}</p>
      {failed && <Link href="/restaurants" className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#ff8500] px-6 font-semibold text-white hover:bg-orange-600">Вернуться к выбору блюд</Link>}
      {paid && <Link href="/restaurants" className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#ff8500] px-6 font-semibold text-white hover:bg-orange-600">Продолжить выбор блюд</Link>}
    </section>
  }

  if (completedOrderId) {
    return <section className="mx-auto max-w-2xl rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm sm:p-12">
      <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-green-50 text-3xl text-green-700">✓</div>
      <h1 className="text-3xl font-bold">Заказ оформлен</h1>
      <p className="mt-3 text-gray-600">Номер заказа: <span className="font-semibold text-gray-900">{completedOrderId}</span></p>
      <p className="mt-2 text-gray-600">Рестораны получили отдельные части заказа. Мы свяжемся с вами для подтверждения.</p>
      <Link href="/restaurants" className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#ff8500] px-6 font-semibold text-white hover:bg-orange-600">Продолжить выбор блюд</Link>
    </section>
  }

  if (!items.length) return <section className="mx-auto max-w-2xl rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm sm:p-12">
    <h1 className="text-2xl font-bold">Корзина пуста</h1>
    <p className="mt-2 text-gray-600">Добавьте блюда, чтобы перейти к оформлению.</p>
    <Link href="/restaurants" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#ff8500] px-6 font-semibold text-white hover:bg-orange-600">Выбрать блюда</Link>
  </section>

  const fieldClass = 'mt-1 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-3 text-gray-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100'
  const labelClass = 'block text-sm font-medium text-gray-700'

  return <div className="mx-auto max-w-6xl">
    <Link href="/restaurants" className="mb-5 inline-block text-sm font-medium text-orange-600 hover:text-orange-700">← Вернуться к выбору блюд</Link>
    <h1 className="mb-6 text-3xl font-bold">Оформление заказа</h1>
    <form onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-5">
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-4 text-xl font-semibold">Контактные данные</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>Имя<input required minLength={2} autoComplete="name" className={fieldClass} value={form.customerName} onChange={(event) => update('customerName', event.target.value)} /></label>
            <label className={labelClass}>Телефон<PhoneInput required name="checkout-phone" autoComplete="tel" placeholder="+7 (999) 123-45-67" className={fieldClass} error={phoneError || undefined} value={form.phone} onBlur={() => {
              const result = russianPhoneSchema.safeParse(form.phone)
              setPhoneError(result.success ? '' : result.error.issues[0]?.message ?? 'Введите корректный номер телефона')
            }} onChange={(phone) => {
              update('phone', phone)
              if (phoneError) {
                const result = russianPhoneSchema.safeParse(phone)
                setPhoneError(result.success ? '' : result.error.issues[0]?.message ?? 'Введите корректный номер телефона')
              }
            }} /></label>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-4 text-xl font-semibold">Адрес доставки</h2>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setAddressModalOpen(true)} className="cursor-pointer rounded-xl border border-orange-500 px-4 py-2 font-medium text-orange-700 hover:bg-orange-50">
              {deliveryCoordinates ? 'Изменить адрес на карте' : 'Выбрать адрес на карте'}
            </button>
            {deliveryCoordinates && <span className="text-sm text-gray-500">Точка на карте будет передана курьеру</span>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={`${labelClass} sm:col-span-2`}>Улица<input required minLength={2} autoComplete="address-line1" className={fieldClass} value={form.street} onChange={(event) => update('street', event.target.value)} /></label>
            <label className={labelClass}>Дом<input required className={fieldClass} value={form.house} onChange={(event) => update('house', event.target.value)} /></label>
            <label className={labelClass}>Квартира<input autoComplete="address-line2" className={fieldClass} value={form.apartment} onChange={(event) => update('apartment', event.target.value)} /></label>
            <label className={labelClass}>Подъезд<input className={fieldClass} value={form.entrance} onChange={(event) => update('entrance', event.target.value)} /></label>
            <label className={`${labelClass} sm:col-span-2`}>Комментарий к заказу<textarea rows={3} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100" value={form.comment} onChange={(event) => update('comment', event.target.value)} /></label>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-4 text-xl font-semibold">Способ оплаты</h2>
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 has-[:checked]:border-orange-500 has-[:checked]:bg-orange-50"><input type="radio" name="payment" checked={form.paymentMethod === 'CARD_ON_DELIVERY'} onChange={() => update('paymentMethod', 'CARD_ON_DELIVERY')} className="accent-orange-500" /><span><span className="block font-medium">Картой курьеру</span><span className="text-sm text-gray-500">Оплата при получении</span></span></label>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 has-[:checked]:border-orange-500 has-[:checked]:bg-orange-50"><input type="radio" name="payment" checked={form.paymentMethod === 'CASH'} onChange={() => update('paymentMethod', 'CASH')} className="accent-orange-500" /><span><span className="block font-medium">Наличными курьеру</span><span className="text-sm text-gray-500">Оплата при получении</span></span></label>
            <label className={`flex items-center gap-3 rounded-xl border border-gray-200 p-4 ${quote?.onlinePaymentEnabled ? 'cursor-pointer has-[:checked]:border-orange-500 has-[:checked]:bg-orange-50' : 'cursor-not-allowed opacity-60'}`}><input type="radio" name="payment" checked={form.paymentMethod === 'ONLINE'} disabled={!quote?.onlinePaymentEnabled} onChange={() => update('paymentMethod', 'ONLINE')} className="accent-orange-500" /><span><span className="block font-medium">Банковской картой онлайн</span><span className="text-sm text-gray-500">{quote?.onlinePaymentEnabled ? 'Безопасная оплата на странице ЮKassa' : 'Онлайн-оплата временно недоступна'}</span></span></label>
          </div>
        </section>
      </div>

      <aside className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:sticky lg:top-28 sm:p-6">
        <h2 className="text-xl font-semibold">Ваш заказ</h2>
        <p className="mt-1 text-sm text-gray-500">{items.reduce((sum, item) => sum + item.quantity, 0)} товаров · {quote?.restaurants.length ?? '…'} ресторан(а)</p>
        <div className="my-4 max-h-72 space-y-4 overflow-auto border-y border-gray-100 py-4">
          {quote?.restaurants.map((restaurant) => <div key={restaurant.restaurantId}>
            <div className="mb-2 flex justify-between gap-2 text-sm font-semibold"><span>{restaurant.restaurantName}</span><span>{formatRubles(restaurant.subtotal)}</span></div>
            {restaurant.items.map((item) => <p key={`${item.variantId}-${item.removedIngredients.join('|')}`} className="flex justify-between gap-3 py-1 text-sm text-gray-600"><span className="min-w-0 truncate">{item.name} · {item.variantName} × {item.quantity}{item.removedIngredients.length > 0 && <span className="block text-orange-800">Без: {item.removedIngredients.join(', ')}</span>}</span><span className="shrink-0">{formatRubles(item.price * item.quantity)}</span></p>)}
          </div>)}
          {!quote && !appliedPromoCode && <p className="text-sm text-gray-500">{quoteError || 'Рассчитываем актуальные цены…'}</p>}
        </div>
        <div className="mb-4 space-y-2">
          <label htmlFor="checkout-promo-code" className="text-sm font-medium text-gray-700">Промокод на первый заказ</label>
          <div className="flex gap-2">
            <input
              id="checkout-promo-code"
              value={promoInput}
              onChange={(event) => {
                setPromoInput(event.target.value.toUpperCase())
                setPromoError('')
                if (appliedPromoCode) {
                  setAppliedPromoCode('')
                  window.localStorage.removeItem(PENDING_PROMO_CODE_STORAGE_KEY)
                }
              }}
              placeholder="Введите промокод"
              autoComplete="off"
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-gray-300 px-3 text-sm uppercase outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />
            {appliedPromoCode ? (
              <button type="button" onClick={removePromoCode} className="cursor-pointer rounded-xl border border-gray-300 px-3 text-sm font-medium text-gray-700 hover:bg-gray-50">Убрать</button>
            ) : (
              <button type="button" onClick={applyPromoCode} disabled={!user && !isUserFetched} className="cursor-pointer rounded-xl bg-[#ff8500] px-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-300">Применить</button>
            )}
          </div>
          {!user && isUserFetched && (
            <p className="text-xs text-gray-600">
              Для использования промокода <Link href={`/authorization/login?next=${encodeURIComponent('/checkout')}`} className="font-medium text-orange-700 underline">войдите в аккаунт</Link>.
            </p>
          )}
          {promoError && <p role="alert" className="text-sm text-red-600">{promoError}</p>}
          {appliedPromoCode && quoteError && <p role="alert" className="text-sm text-red-600">{quoteError}</p>}
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-gray-600">Блюда</span><span>{quote ? formatRubles(quote.itemsTotal) : '—'}</span></div>
          {quote && quote.discountAmount > 0 && <div className="flex justify-between text-green-700"><span>Промокод {quote.promoCode}</span><span>−{formatRubles(quote.discountAmount)}</span></div>}
          <div className="flex justify-between"><span className="text-gray-600">Доставка</span><span>{quote ? quote.deliveryFee ? formatRubles(quote.deliveryFee) : 'Бесплатно' : '—'}</span></div>
          {quote && <div className="rounded-lg bg-orange-50 px-3 py-2 text-xs leading-5 text-gray-600">До 1 000 ₽ — 199 ₽ · свыше 1 000 ₽ — 130 ₽ · от 1 500 ₽ — бесплатно. Доставка ориентировочно {quote.deliveryMinMinutes}–{quote.deliveryMaxMinutes} мин.</div>}
          <div className="flex justify-between border-t border-gray-100 pt-3 text-lg font-bold"><span>Итого</span><span>{quote ? formatRubles(quote.total) : '—'}</span></div>
        </div>
        {quoteError && !appliedPromoCode && <p role="alert" className="mt-3 text-sm text-red-600">{quoteError}</p>}
        {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={submitting || loadingQuote || !quote || !!quoteError} className="mt-5 flex min-h-12 w-full items-center justify-center rounded-xl bg-[#ff8500] px-4 font-semibold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-300">{submitting ? 'Оформляем…' : 'Подтвердить заказ'}</button>
        <p className="mt-3 text-center text-xs text-gray-500">Стоимость будет ещё раз проверена при оформлении.</p>
      </aside>
    </form>
    {addressModalOpen && (
      <DeliveryAddressModal
        initialAddress={deliveryAddress}
        onClose={() => setAddressModalOpen(false)}
        onConfirm={(address) => {
          useDeliveryAddressStore.getState().setAddress(address)
          setAddressModalOpen(false)
        }}
      />
    )}
  </div>
}
