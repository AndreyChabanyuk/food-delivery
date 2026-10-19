'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useCurrentUser } from '@/features/auth/api/useCurrentUser';
import { AdminData, OpsOrder, adminApi, courierApi, restaurantApi } from './api';

const money = (amount: number) => `${new Intl.NumberFormat('ru-RU').format(amount)} ₽`;
const statusNames: Record<string, string> = { PENDING: 'Ожидает подтверждения', ACCEPTED: 'Принят', PREPARING: 'Готовится', READY: 'Готов', DELIVERING: 'В пути', COMPLETED: 'Доставлен', CANCELLED: 'Отменён' };

export default function OperationsDashboard() {
  const pathname = usePathname();
  const kind = pathname.startsWith('/admin') ? 'admin' : pathname.startsWith('/courier') ? 'courier' : 'restaurant';
  const { data: user, isPending: loadingUser } = useCurrentUser();
  const [admin, setAdmin] = useState<AdminData | null>(null);
  const [orders, setOrders] = useState<OpsOrder[]>([]);
  const [deliveries, setDeliveries] = useState<{ id: string; status: string; order: OpsOrder }[]>([]);
  const [emailByRestaurant, setEmailByRestaurant] = useState<Record<string, string>>({});
  const [roleByRestaurant, setRoleByRestaurant] = useState<Record<string, string>>({});
  const [courierEmail, setCourierEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    setError('');
    try {
      if (kind === 'admin') setAdmin(await adminApi.getDashboard());
      if (kind === 'restaurant') setOrders(await restaurantApi.getOrders());
      if (kind === 'courier') setDeliveries(await courierApi.getDeliveries());
    } catch (e) { setError(e instanceof Error ? e.message : 'Ошибка загрузки'); }
  }, [kind]);
  useEffect(() => { if (!user) return; void refresh(); const timer = window.setInterval(() => void refresh(), 15000); return () => window.clearInterval(timer); }, [refresh, user]);

  const run = async (operation: () => Promise<unknown>) => {
    setBusy(true); setError('');
    try { await operation(); await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Не удалось выполнить действие'); }
    finally { setBusy(false); }
  };

  if (loadingUser) return <main className="mx-auto max-w-5xl p-6">Загрузка кабинета…</main>;
  if (!user) return <Gate title="Войдите в аккаунт" />;
  const allowed = kind === 'admin' ? user.role === 'ADMIN' : kind === 'courier' ? Boolean(user.courierId) : user.restaurantStaff.length > 0;
  if (!allowed) return <Gate title="Нет доступа к этому кабинету" />;

  return <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-8">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-gray-500">{user.name || user.email}</p><h1 className="text-3xl font-bold">{kind === 'admin' ? 'Панель администратора' : kind === 'courier' ? 'Кабинет курьера' : 'Кабинет ресторана'}</h1></div><nav className="flex gap-4 text-orange-600"><Link href="/profile">Профиль</Link><Link href="/">На главную</Link></nav></div>
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
    {kind === 'admin' && admin && <>
      <section className="rounded-2xl border bg-white p-5"><h2 className="mb-4 text-xl font-semibold">Рестораны и доступы</h2><div className="grid gap-4 md:grid-cols-2">{admin.restaurants.map((restaurant) => <article key={restaurant.id} className="rounded-xl bg-gray-50 p-4"><div className="flex items-center justify-between gap-3"><h3 className="font-semibold">{restaurant.name}</h3><select aria-label={`Доступность ресторана ${restaurant.name}`} value={restaurant.status} disabled={busy} onChange={(e) => void run(() => adminApi.updateRestaurantStatus(restaurant.id, e.target.value))} className="rounded-lg border bg-white px-2 py-1 text-sm"><option value="OPEN">Открыт</option><option value="BUSY">Загружен</option><option value="CLOSED">Закрыт</option><option value="OFFLINE">Недоступен</option></select></div><ul className="my-3 space-y-1 text-sm">{restaurant.staff.map((staff) => <li key={staff.id} className="flex items-center justify-between gap-2">{staff.user.name || staff.user.email} · {staff.role}<button disabled={busy} onClick={() => void run(() => adminApi.removeRestaurantStaff(restaurant.id, staff.id))} className="text-red-600">Убрать</button></li>)}</ul><form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); const email = emailByRestaurant[restaurant.id] || ''; const role = roleByRestaurant[restaurant.id] || 'MANAGER'; void run(() => adminApi.assignRestaurantStaff(restaurant.id, email, role)); }}><input required type="email" placeholder="Email существующего аккаунта" value={emailByRestaurant[restaurant.id] || ''} onChange={(e) => setEmailByRestaurant({ ...emailByRestaurant, [restaurant.id]: e.target.value })} className="min-w-40 flex-1 rounded-lg border px-3 py-2"/><select aria-label="Роль в ресторане" value={roleByRestaurant[restaurant.id] || 'MANAGER'} onChange={(e) => setRoleByRestaurant({ ...roleByRestaurant, [restaurant.id]: e.target.value })} className="rounded-lg border px-2"><option value="MANAGER">Менеджер</option><option value="KITCHEN">Кухня</option></select><button disabled={busy} className="rounded-lg bg-orange-500 px-3 py-2 text-white">Назначить</button></form></article>)}</div></section>
      <section className="rounded-2xl border bg-white p-5"><h2 className="mb-3 text-xl font-semibold">Курьеры</h2><form className="mb-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); void run(() => adminApi.registerCourier(courierEmail)); setCourierEmail(''); }}><input required type="email" placeholder="Email существующего аккаунта" value={courierEmail} onChange={(e) => setCourierEmail(e.target.value)} className="min-w-0 flex-1 rounded-lg border px-3 py-2"/><button disabled={busy} className="rounded-lg bg-orange-500 px-4 text-white">Добавить курьера</button></form><ul className="space-y-2">{admin.couriers.map((courier) => <li key={courier.id} className="flex justify-between">{courier.user.name || courier.user.email}<button disabled={busy} onClick={() => void run(() => adminApi.deactivateCourier(courier.id))} className="text-red-600">Отключить</button></li>)}</ul></section>
      <section><h2 className="mb-3 text-xl font-semibold">Активные заказы по ресторанам</h2><OrderList orders={admin.orders} admin couriers={admin.couriers} busy={busy} act={run}/></section>
    </>}
    {kind === 'restaurant' && <section><h2 className="mb-3 text-xl font-semibold">Заказы ваших ресторанов</h2><OrderList orders={orders} busy={busy} act={run} canManage={(restaurantId) => user.restaurantStaff.some((membership) => membership.restaurant.id === restaurantId && membership.role === 'MANAGER')}/></section>}
    {kind === 'courier' && <section className="space-y-4"><h2 className="text-xl font-semibold">Назначенные доставки</h2>{deliveries.length === 0 && <p className="rounded-xl bg-gray-50 p-6 text-gray-600">Сейчас у вас нет активных доставок.</p>}{deliveries.map((delivery) => <article key={delivery.id} className="rounded-2xl border bg-white p-5"><div className="flex justify-between"><h3 className="text-lg font-semibold">{delivery.order.restaurant.name} · {money(delivery.order.totalPrice)}</h3><b>{delivery.status}</b></div><p className="mt-2">{delivery.order.orderGroup?.customerName || 'Клиент'} · {delivery.order.orderGroup?.phone || 'Телефон не указан'}</p><p>{delivery.order.orderGroup ? `${delivery.order.orderGroup.street}, ${delivery.order.orderGroup.house}${delivery.order.orderGroup.apartment ? `, кв. ${delivery.order.orderGroup.apartment}` : ''}${delivery.order.orderGroup.entrance ? `, подъезд ${delivery.order.orderGroup.entrance}` : ''}` : 'Адрес не указан'}</p><ul className="my-3 text-sm text-gray-600">{delivery.order.items.map((item) => <li key={item.id}>{item.itemName} ({item.variantName}) × {item.quantity}</li>)}</ul>{delivery.status === 'ASSIGNED' && <ActionButton busy={busy} onClick={() => void run(() => courierApi.updateDeliveryStatus(delivery.id, 'ACCEPTED'))}>Принять доставку</ActionButton>}{delivery.status === 'ACCEPTED' && <ActionButton busy={busy} onClick={() => void run(() => courierApi.updateDeliveryStatus(delivery.id, 'PICKED_UP'))}>Забрал заказ</ActionButton>}{delivery.status === 'PICKED_UP' && <ActionButton busy={busy} onClick={() => void run(() => courierApi.updateDeliveryStatus(delivery.id, 'DELIVERED'))}>Доставил</ActionButton>}</article>)}</section>}
  </main>;
}

function OrderList({ orders, admin = false, couriers = [], busy, act, canManage = () => false }: { orders: OpsOrder[]; admin?: boolean; couriers?: NonNullable<AdminData>['couriers']; busy: boolean; act: (fn: () => Promise<unknown>) => Promise<void>; canManage?: (restaurantId: string) => boolean }) {
  if (!orders.length) return <p className="rounded-xl bg-gray-50 p-6 text-gray-600">Активных заказов пока нет.</p>;
  return <div className="space-y-4">{orders.map((order) => <article key={order.id} className="rounded-2xl border bg-white p-5"><div className="flex flex-wrap justify-between gap-2"><div><h3 className="text-lg font-semibold">{order.restaurant.name} · {order.orderGroup?.customerName || 'Заказ'} · {money(order.totalPrice)}</h3><p className="text-gray-500">{statusNames[order.status] || order.status} · {order.orderGroup?.paymentMethod || '—'} / {order.orderGroup?.paymentStatus || '—'}</p></div><p className="text-sm text-gray-600">{order.orderGroup?.deliveryMinMinutes ?? '—'}–{order.orderGroup?.deliveryMaxMinutes ?? '—'} мин.</p></div><ul className="my-3 space-y-1 text-sm">{order.items.map((item) => <li key={item.id}>{item.itemName} ({item.variantName}) × {item.quantity} — {money(item.price * item.quantity)}</li>)}</ul>{order.orderGroup?.comment && <p className="mb-3 text-sm">Комментарий: {order.orderGroup.comment}</p>}<div className="flex flex-wrap gap-2">{order.status === 'PENDING' && (admin || canManage(order.restaurant.id)) && <><ActionButton busy={busy} onClick={() => void act(() => (admin ? adminApi.updateOrderStatus(order.id, 'ACCEPTED') : restaurantApi.updateOrderStatus(order.id, 'ACCEPTED')))}>Принять</ActionButton><ActionButton busy={busy} subtle onClick={() => void act(() => (admin ? adminApi.updateOrderStatus(order.id, 'CANCELLED') : restaurantApi.updateOrderStatus(order.id, 'CANCELLED')))}>Отменить</ActionButton></>}{order.status === 'ACCEPTED' && <ActionButton busy={busy} onClick={() => void act(() => (admin ? adminApi.updateOrderStatus(order.id, 'PREPARING') : restaurantApi.updateOrderStatus(order.id, 'PREPARING')))}>Начать готовить</ActionButton>}{order.status === 'PREPARING' && <ActionButton busy={busy} onClick={() => void act(() => (admin ? adminApi.updateOrderStatus(order.id, 'READY') : restaurantApi.updateOrderStatus(order.id, 'READY')))}>Заказ готов</ActionButton>}{admin && order.status === 'READY' && <select disabled={busy} defaultValue="" onChange={(e) => e.target.value && void act(() => adminApi.assignCourier(order.id, e.target.value))} className="rounded-lg border px-3 py-2"><option value="">Назначить курьера</option>{couriers.map((c) => <option key={c.id} value={c.id}>{c.user.name || c.user.email}</option>)}</select>}<span className="self-center text-sm text-gray-500">{order.delivery?.courier?.user.name || (order.delivery?.courierId ? 'Курьер назначен' : order.status === 'READY' ? 'Ожидает курьера' : '')}</span></div></article>)}</div>;
}
function ActionButton({ children, onClick, busy, subtle = false }: { children: ReactNode; onClick: () => void; busy: boolean; subtle?: boolean }) { return <button disabled={busy} onClick={onClick} className={`rounded-lg px-4 py-2 font-semibold disabled:opacity-50 ${subtle ? 'border border-orange-300 text-orange-700' : 'bg-orange-500 text-white hover:bg-orange-600'}`}>{children}</button>; }
function Gate({ title }: { title: string }) { return <main className="mx-auto max-w-xl p-8 text-center"><h1 className="mb-4 text-2xl font-bold">{title}</h1><p className="mb-5 text-gray-600">Доступ выдаёт администратор после входа в обычный аккаунт.</p><Link className="rounded-lg bg-orange-500 px-5 py-3 text-white" href="/authorization/login?next=/">Войти</Link></main>; }
