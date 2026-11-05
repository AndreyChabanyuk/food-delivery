'use client';

import Link from 'next/link';
import { Fragment, useState } from 'react';
import type { AdminData, OpsOrder } from './api';

const restaurantStatuses: Record<string, { label: string; dot: string }> = {
	OPEN: { label: 'Открыт', dot: 'bg-emerald-500' },
	BUSY: { label: 'Загружен', dot: 'bg-amber-500' },
	CLOSED: { label: 'Закрыт', dot: 'bg-slate-400' },
	OFFLINE: { label: 'Не в сети', dot: 'bg-rose-500' },
};

const paymentMethodNames: Record<string, string> = {
	CASH: 'Наличными',
	CARD_ON_DELIVERY: 'Картой курьеру',
	ONLINE: 'Онлайн',
};

const paymentStatusNames: Record<string, string> = {
	NOT_REQUIRED: 'Не требуется',
	PENDING: 'Ожидается',
	PAID: 'Оплачено',
	FAILED: 'Не прошло',
};

function isFailedOnlinePayment(order: OpsOrder) {
	return order.status === 'PENDING'
		&& order.orderGroup?.paymentMethod === 'ONLINE'
		&& order.orderGroup.paymentStatus === 'FAILED';
}

function needsAttention(order: OpsOrder) {
	return isFailedOnlinePayment(order)
		|| (order.status === 'READY' && !order.delivery?.courierId);
}

function formatCreatedAt(value?: string) {
	if (!value) return 'Время не указано';
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return 'Время не указано';
	return new Intl.DateTimeFormat('ru-RU', {
		day: 'numeric',
		month: 'short',
		hour: '2-digit',
		minute: '2-digit',
	}).format(date);
}

function formatMoney(value: number) {
	return `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;
}

function paymentLabel(order: OpsOrder) {
	const method = order.orderGroup?.paymentMethod;
	const status = order.orderGroup?.paymentStatus;
	if (!method) return 'Данные об оплате отсутствуют';
	if (method !== 'ONLINE') return paymentMethodNames[method] ?? method;
	return `${paymentMethodNames[method]} · ${status ? paymentStatusNames[status] ?? status : 'статус неизвестен'}`;
}

function attentionLabel(order: OpsOrder) {
	if (isFailedOnlinePayment(order)) {
		return { label: 'Ошибка онлайн-оплаты', className: 'bg-rose-50 text-rose-700' };
	}
	return { label: 'Не назначен курьер', className: 'bg-orange-50 text-orange-800' };
}

function OrderTable({
	orders,
	mode,
}: {
	orders: OpsOrder[];
	mode: 'pending' | 'attention';
}) {
	const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
	const title = mode === 'pending' ? 'Ожидают обработки' : 'Требуют внимания';
	const description = mode === 'pending'
		? 'Новые заказы: статус оплаты и подтверждение ресторана.'
		: 'Исключения, по которым может потребоваться вмешательство владельца.';
	const emptyMessage = mode === 'pending'
		? 'Новых заказов, ожидающих обработки, сейчас нет.'
		: 'Заказов с выявленными проблемами сейчас нет.';

	return (
		<section aria-labelledby={`${mode}-orders-title`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40">
			<div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
				<div>
					<h2 id={`${mode}-orders-title`} className="font-semibold">{title}</h2>
					<p className="mt-1 text-sm text-slate-500">{description}</p>
				</div>
				<span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">{orders.length}</span>
			</div>
			{orders.length === 0 ? (
				<p className="px-5 py-8 text-sm text-slate-500 sm:px-6">{emptyMessage}</p>
			) : <div className="overflow-x-auto">
			<table className="w-full min-w-[980px] border-collapse text-left text-sm">
				<caption className="sr-only">{title}</caption>
				<thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
					<tr>
						<th scope="col" className="px-5 py-3 font-semibold sm:px-6">Заказ</th>
						<th scope="col" className="px-4 py-3 font-semibold">Ресторан и клиент</th>
						<th scope="col" className="px-4 py-3 font-semibold">Состав</th>
						<th scope="col" className="px-4 py-3 font-semibold">Оплата</th>
						<th scope="col" className="px-4 py-3 font-semibold">Состояние</th>
						<th scope="col" className="px-4 py-3 text-right font-semibold">Сумма</th>
						<th scope="col" className="px-5 py-3 text-right font-semibold sm:px-6"><span className="sr-only">Детали заказа</span></th>
					</tr>
				</thead>
				<tbody className="divide-y divide-slate-100">
					{orders.map((order) => {
						const expanded = expandedOrderId === order.id;
						const detailId = `order-details-${order.id}`;
						const orderItems = order.items.slice(0, 2);
						const paymentStatus = order.orderGroup?.paymentStatus;
						const state = mode === 'attention'
							? attentionLabel(order)
							: order.status === 'PENDING' && order.orderGroup?.paymentMethod === 'ONLINE' && paymentStatus !== 'PAID'
								? { label: paymentStatus === 'FAILED' ? 'Оплата не прошла' : 'Ожидает оплаты', className: paymentStatus === 'FAILED' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800' }
								: { label: 'Ждёт подтверждения ресторана', className: 'bg-amber-50 text-amber-800' };

						return (
							<Fragment key={order.id}>
								<tr className="align-top hover:bg-slate-50/70">
									<td className="whitespace-nowrap px-5 py-4 sm:px-6">
										<p className="font-semibold text-slate-900">№{order.id.slice(-6).toUpperCase()}</p>
										<p className="mt-1 text-xs text-slate-500">{formatCreatedAt(order.orderGroup?.createdAt)}</p>
									</td>
									<td className="max-w-52 px-4 py-4">
										<p className="truncate font-medium text-slate-900">{order.restaurant.name}</p>
										<p className="mt-1 truncate text-xs text-slate-500">{order.orderGroup?.customerName || 'Клиент не указан'}</p>
									</td>
									<td className="max-w-64 px-4 py-4 text-slate-600">
										{orderItems.map((item) => <p key={item.id} className="truncate">{item.itemName} × {item.quantity}</p>)}
										{order.items.length > orderItems.length && <p className="mt-1 text-xs text-slate-500">и ещё {order.items.length - orderItems.length}</p>}
									</td>
									<td className="max-w-48 px-4 py-4 text-slate-600">{paymentLabel(order)}</td>
									<td className="px-4 py-4">
										<span className={`inline-flex max-w-52 rounded-full px-2.5 py-1.5 text-xs font-semibold ${state.className}`}>{state.label}</span>
									</td>
									<td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-slate-900">{formatMoney(order.totalPrice)}</td>
									<td className="whitespace-nowrap px-5 py-4 text-right sm:px-6">
										<button
											type="button"
											aria-expanded={expanded}
											aria-controls={detailId}
											onClick={() => setExpandedOrderId(expanded ? null : order.id)}
											className="font-semibold text-orange-700 hover:text-orange-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
										>
											{expanded ? 'Скрыть' : 'Подробнее'}
										</button>
									</td>
								</tr>
								{expanded && (
									<tr id={detailId} key={`${order.id}-details`}>
										<td colSpan={7} className="bg-slate-50 px-5 py-5 sm:px-6">
											<div className="grid gap-5 lg:grid-cols-3">
												<div>
													<h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Состав заказа</h3>
													<ul className="mt-2 space-y-2">
														{order.items.map((item) => (
															<li key={item.id} className="flex justify-between gap-4 text-sm">
																<span>{item.itemName} · {item.variantName} × {item.quantity}</span>
																<span className="whitespace-nowrap font-medium">{formatMoney(item.price * item.quantity)}</span>
															</li>
														))}
													</ul>
												</div>
												<div>
													<h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Покупатель и доставка</h3>
													<p className="mt-2 text-sm">{order.orderGroup?.customerName || 'Имя не указано'}</p>
													<p className="mt-1 text-sm text-slate-600">{order.orderGroup?.phone || 'Телефон не указан'}</p>
													<p className="mt-1 text-sm text-slate-600">
														{order.orderGroup
															? `${order.orderGroup.street}, ${order.orderGroup.house}${order.orderGroup.apartment ? `, кв. ${order.orderGroup.apartment}` : ''}${order.orderGroup.entrance ? `, подъезд ${order.orderGroup.entrance}` : ''}`
															: 'Адрес не указан'}
													</p>
												</div>
												<div>
													<h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Комментарий</h3>
													<p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{order.orderGroup?.comment || 'Комментария нет'}</p>
													<p className="mt-3 text-sm text-slate-600">Оплата: {paymentLabel(order)}</p>
												</div>
											</div>
										</td>
									</tr>
								)}
							</Fragment>
						);
					})}
				</tbody>
			</table>
			</div>}
		</section>
	);
}

export function AdminOverview({ data }: { data: AdminData }) {
	const isAwaitingPaymentFailure = (order: OpsOrder) => isFailedOnlinePayment(order);
	const awaitingOrders = data.orders.filter(
		(order) => order.status === 'PENDING' && !isAwaitingPaymentFailure(order),
	);
	const attentionOrders = data.orders.filter(needsAttention);
	const waitingForCourier = data.orders.filter(
		(order) => order.status === 'READY' && !order.delivery?.courierId,
	).length;
	const openRestaurants = data.restaurants.filter((restaurant) => restaurant.status === 'OPEN').length;
	const statusCounts = data.restaurants.reduce<Record<string, number>>((counts, restaurant) => {
		counts[restaurant.status] = (counts[restaurant.status] ?? 0) + 1;
		return counts;
	}, {});

	const metrics = [
		{ label: 'Заказы ресторанов в работе', value: data.orders.length, detail: 'Один заказ клиента может включать несколько ресторанов', tone: 'text-slate-950' },
		{ label: 'Новые заказы', value: awaitingOrders.length, detail: 'Ждут подтверждения ресторана или оплаты', tone: 'text-amber-700' },
		{ label: 'Готовы без курьера', value: waitingForCourier, detail: 'Нужно назначить доставку', tone: 'text-orange-700' },
		{ label: 'Открытые рестораны', value: `${openRestaurants} / ${data.restaurants.length}`, detail: 'Статус OPEN', tone: 'text-emerald-700' },
		{ label: 'Активные аккаунты курьеров', value: data.couriers.length, detail: 'Это не показатель свободных курьеров', tone: 'text-slate-950' },
	];

	return (
		<div className="space-y-6">
			<section aria-label="Сводка сервиса" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
				{metrics.map((metric) => (
					<article key={metric.label} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/40 sm:p-5">
						<h2 className="min-h-10 text-sm font-medium leading-5 text-slate-600">{metric.label}</h2>
						<p className={`mt-2 text-3xl font-semibold tracking-tight ${metric.tone}`}>{metric.value}</p>
						<p className="mt-2 text-xs leading-5 text-slate-500">{metric.detail}</p>
					</article>
				))}
			</section>

			<OrderTable orders={awaitingOrders} mode="pending" />
			<OrderTable orders={attentionOrders} mode="attention" />

			<section aria-labelledby="restaurants-summary-title" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6">
				<div className="flex items-start justify-between gap-3">
					<div>
						<h2 id="restaurants-summary-title" className="font-semibold">Состояние ресторанов</h2>
						<p className="mt-1 text-sm text-slate-500">Сводка по текущим статусам</p>
					</div>
					<Link href="/admin#restaurants" className="shrink-0 text-sm font-semibold text-orange-700 hover:text-orange-800">Управлять</Link>
				</div>
				{data.restaurants.length === 0 ? (
					<p className="mt-5 text-sm text-slate-500">Рестораны пока не добавлены.</p>
				) : (
					<ul className="mt-5 space-y-3">
						{Object.entries(restaurantStatuses).map(([status, details]) => (
							<li key={status} className="flex items-center justify-between gap-3 text-sm">
								<span className="flex min-w-0 items-center gap-2">
									<span className={`size-2 shrink-0 rounded-full ${details.dot}`} aria-hidden="true" />
									<span className="truncate text-slate-600">{details.label}</span>
								</span>
								<span className="font-semibold text-slate-900">{statusCounts[status] ?? 0}</span>
							</li>
						))}
					</ul>
				)}
			</section>
		</div>
	);
}
