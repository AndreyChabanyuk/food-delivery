'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import CartBasketIcon from '@/shared/ui/icons/CartBasketIcon'
import { getCartItemTotal, getCartTotals, useCartStore } from '../store/cart.store'
import { formatRubles } from '@/utils/formatRubles'
import { OPEN_CART_EVENT } from '../cart.events'

export function Cart() {
	const items = useCartStore((state) => state.items)
	const addItem = useCartStore((state) => state.addItem)
	const removeItem = useCartStore((state) => state.removeItem)
	const deleteItem = useCartStore((state) => state.deleteItem)
	const clearCart = useCartStore((state) => state.clearCart)
	const totals = getCartTotals(items)
	const [isOpen, setIsOpen] = useState(false)
	const [isMobile, setIsMobile] = useState(false)
	const [panelTop, setPanelTop] = useState(0)
	const [panelRight, setPanelRight] = useState(0)
	const [panelHeight, setPanelHeight] = useState(0)
	const triggerRef = useRef<HTMLButtonElement>(null)
	const closeRef = useRef<HTMLButtonElement>(null)

	const closeCart = useCallback((restoreFocus = true) => {
		setIsOpen(false)
		if (restoreFocus) requestAnimationFrame(() => triggerRef.current?.focus())
	}, [])

	const updatePanelPosition = useCallback(() => {
		if (!triggerRef.current) return
		const triggerBounds = triggerRef.current.getBoundingClientRect()
		const desiredHeight = Math.min(window.innerHeight * 0.8, 800)
		const top = Math.max(16, Math.min(triggerBounds.bottom + 8, window.innerHeight - desiredHeight - 16))
		setPanelTop(top)
		setPanelRight(0)
		setPanelHeight(Math.min(desiredHeight, window.innerHeight - top - 16))
	}, [])

	const openCart = useCallback(() => {
		updatePanelPosition()
		setIsOpen(true)
	}, [updatePanelPosition])

	useEffect(() => {
		window.addEventListener(OPEN_CART_EVENT, openCart)
		return () => window.removeEventListener(OPEN_CART_EVENT, openCart)
	}, [openCart])

	useEffect(() => {
		const media = window.matchMedia('(max-width: 767px)')
		const updateViewport = () => setIsMobile(media.matches)
		updateViewport()
		media.addEventListener('change', updateViewport)
		return () => media.removeEventListener('change', updateViewport)
	}, [])

	useEffect(() => {
		if (!isOpen) return
		closeRef.current?.focus()
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				event.stopPropagation()
				closeCart()
				return
			}
			if (event.key !== 'Tab') return
			const panel = document.getElementById('shopping-cart-panel')
			const focusable = panel?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]')
			if (!focusable?.length) return
			const first = focusable[0]
			const last = focusable[focusable.length - 1]
			if (event.shiftKey && document.activeElement === first) {
				event.preventDefault()
				last.focus()
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault()
				first.focus()
			}
		}
		document.addEventListener('keydown', onKeyDown)
		if (isMobile) {
			const previousOverflow = document.body.style.overflow
			document.body.style.overflow = 'hidden'
			return () => {
				document.removeEventListener('keydown', onKeyDown)
				document.body.style.overflow = previousOverflow
			}
		}
		return () => document.removeEventListener('keydown', onKeyDown)
	}, [closeCart, isMobile, isOpen])

	useEffect(() => {
		if (!isOpen || isMobile) return
		window.addEventListener('resize', updatePanelPosition)
		return () => window.removeEventListener('resize', updatePanelPosition)
	}, [isMobile, isOpen, updatePanelPosition])

	return (
		<>
			<button
				ref={triggerRef}
				type="button"
				onClick={() => isOpen ? closeCart(false) : openCart()}
				aria-label={`Открыть корзину, товаров: ${totals.count}`}
				aria-expanded={isOpen}
				aria-controls="shopping-cart-panel"
				style={{ position: 'relative' }}
				className="flex size-11 shrink-0 items-center justify-center rounded-full text-gray-900 transition-colors hover:bg-orange-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
			>
				<CartBasketIcon width={32} height={32} />
				{totals.count > 0 && (
					<span
						aria-hidden="true"
						style={{
							position: 'absolute',
							right: '-6px',
							bottom: '-6px',
							minWidth: '20px',
							height: '20px',
							padding: '0 4px',
							borderRadius: '9999px',
							backgroundColor: '#dc2626',
							color: '#fff',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontSize: '12px',
							fontWeight: 700,
							lineHeight: 1,
							boxShadow: '0 0 0 2px #f1f1f1',
						}}
					>
						{totals.count}
					</span>
				)}
			</button>

			{isOpen && (
				<div className="fixed inset-0 z-[100001]" onMouseDown={() => closeCart()}>
					<section
						id="shopping-cart-panel"
						role="dialog"
						aria-modal={isMobile}
						aria-labelledby="shopping-cart-title"
						onMouseDown={(event) => event.stopPropagation()}
						className={`fixed flex flex-col overflow-hidden bg-white text-gray-900 shadow-2xl ring-1 ring-black/5 ${
							isMobile
								? 'inset-0 h-[100dvh] w-full rounded-none pb-[env(safe-area-inset-bottom)]'
								: 'min-h-0 w-[min(400px,calc(100vw-2rem))] rounded-2xl'
						}`}
						style={!isMobile ? { top: panelTop, right: panelRight, height: panelHeight, maxHeight: 'calc(100dvh - 2rem)' } : undefined}
					>
						<header className="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-3">
							<div>
								<h2 id="shopping-cart-title" className="text-lg font-bold">Корзина</h2>
								<p className="text-sm text-gray-500">{totals.count} {pluralize(totals.count)}</p>
							</div>
							<button
								ref={closeRef}
								type="button"
								onClick={() => closeCart()}
								aria-label="Закрыть корзину"
								className="flex size-10 items-center justify-center rounded-full text-2xl text-gray-600 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-orange-600"
							>
								×
							</button>
						</header>

						{items.length === 0 ? (
							<div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-6 text-center">
								<div className="mb-4 flex size-16 items-center justify-center rounded-full bg-orange-50 text-orange-600">
									<CartBasketIcon width={36} height={36} />
								</div>
								<h3 className="text-lg font-semibold">Корзина пока пуста</h3>
								<p className="mt-2 text-sm text-gray-500">Выберите блюда, а мы сохраним их здесь.</p>
								<Link href="/restaurants" onClick={() => closeCart(false)} className="mt-5 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#ff8500] px-6 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600">
									К выбору блюд
								</Link>
							</div>
						) : (
							<>
								<ul className="min-h-0 flex-1 divide-y divide-gray-100 overflow-y-auto overscroll-contain px-6">
									{items.map((item) => (
										<li key={`${item.variantId}-${item.modifiers.slice().sort().join(',')}`} className="flex flex-col gap-1.5 py-3">
											<div className="flex items-start justify-between gap-2">
												<p className="line-clamp-2 min-w-0 text-xs font-semibold">{item.name ?? `Блюдо ${item.variantId.slice(0, 8)}`}</p>
												<button type="button" onClick={() => deleteItem(item)} aria-label={`Удалить: ${item.name ?? item.variantId}`} className="flex size-6 shrink-0 items-center justify-center rounded-full text-lg leading-none text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-orange-600">
													×
												</button>
											</div>
											{item.variantName && <p className="truncate text-[11px] text-gray-500">{item.variantName}</p>}
											<div className="flex min-w-0 items-center justify-between gap-2">
												<span className="relative flex size-[60px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-orange-50" style={{ width: 60, height: 60 }}>
													{item.image ? <Image src={item.image} alt="" fill sizes="60px" unoptimized className="object-cover" /> : <DishIcon />}
												</span>
												<div className="flex h-7 shrink-0 items-center rounded-lg border border-gray-200">
													<button type="button" onClick={() => removeItem(item)} aria-label={`Уменьшить количество: ${item.name ?? item.variantId}`} className="flex size-7 items-center justify-center rounded-l-lg text-sm hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-orange-600">−</button>
													<span aria-label={`Количество: ${item.quantity}`} className="min-w-6 text-center text-xs font-semibold">{item.quantity}</span>
													<button type="button" onClick={() => addItem({ ...item, quantity: 1 })} aria-label={`Увеличить количество: ${item.name ?? item.variantId}`} className="flex size-7 items-center justify-center rounded-r-lg text-sm hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-orange-600">+</button>
												</div>
												<div className="shrink-0 text-right" style={{ width: 88, flex: '0 0 88px' }}>
															<p className="whitespace-nowrap text-xs font-semibold">{formatRubles(getCartItemTotal(item))}</p>
															{item.quantity > 1 && <p className="whitespace-nowrap text-[10px] text-gray-500">{formatRubles(item.price)} / шт.</p>}
												</div>
											</div>
											{item.modifiers.length > 0 && <p className="text-[11px] text-gray-500">Добавки: {item.modifiers.join(', ')}</p>}
										{item.removedIngredients?.length > 0 && <p className="text-[11px] text-gray-500">Без: {item.removedIngredients.join(', ')}</p>}
										</li>
									))}
								</ul>

								<footer className="shrink-0 border-t border-gray-100 bg-white px-5 pb-6 pt-3">
									<div className="mb-1 flex justify-between text-sm text-gray-600"><span>Товары</span><span>{formatRubles(totals.price)}</span></div>
									<div className="mb-2 flex justify-between gap-2 text-xs text-gray-500"><span>Доставка</span><span className="text-right">Рассчитается при оформлении</span></div>
									<div className="mb-3 flex justify-between text-base font-bold"><span>Итого</span><span>{formatRubles(totals.price)}</span></div>
									<Link href="/checkout" onClick={() => closeCart(false)} className="flex min-h-11 items-center justify-center rounded-xl bg-[#ff8500] px-4 text-center font-semibold text-white transition-colors hover:bg-orange-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600">
										Перейти к оформлению
									</Link>
									<button type="button" onClick={clearCart} className="mt-2 flex min-h-10 w-full items-center justify-center rounded-xl border border-orange-200 px-4 text-center font-semibold text-[#b85f00] transition-colors hover:bg-orange-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600">
										Очистить корзину
									</button>
								</footer>
							</>
						)}
					</section>
				</div>
			)}
		</>
	)
}

function DishIcon() {
	return (
		<svg aria-hidden="true" width="48" height="48" viewBox="0 0 24 24" fill="none" style={{ display: 'block', color: '#ff8500' }}>
			<circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
			<circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
		</svg>
	)
}

function pluralize(count: number) {
	const remainder100 = count % 100
	if (remainder100 >= 11 && remainder100 <= 14) return 'товаров'
	const remainder10 = count % 10
	if (remainder10 === 1) return 'товар'
	if (remainder10 >= 2 && remainder10 <= 4) return 'товара'
	return 'товаров'
}
