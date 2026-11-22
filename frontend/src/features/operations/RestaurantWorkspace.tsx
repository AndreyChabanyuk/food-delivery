'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { OpsOrder, RestaurantWorkspace, restaurantApi } from './api';
import { RestaurantMenuWorkspace } from './RestaurantMenuWorkspace';

const money = (amount: number) => `${new Intl.NumberFormat('ru-RU').format(amount)} ₽`;
const days = [
  { value: 1, label: 'Понедельник' }, { value: 2, label: 'Вторник' },
  { value: 3, label: 'Среда' }, { value: 4, label: 'Четверг' },
  { value: 5, label: 'Пятница' }, { value: 6, label: 'Суббота' },
  { value: 0, label: 'Воскресенье' },
];
const orderStatusNames: Record<string, string> = {
  PENDING: 'Ожидает подтверждения', ACCEPTED: 'Принят, ждёт начала на кухне', PREPARING: 'Готовится на кухне',
  READY: 'Готов, ожидает курьера', DELIVERING: 'Курьер в пути',
  COMPLETED: 'Доставлен', CANCELLED: 'Отменён',
};
const paymentMethodNames: Record<string, string> = {
  CASH: 'Наличными курьеру', CARD_ON_DELIVERY: 'Картой курьеру', ONLINE: 'Онлайн',
};
const paymentStatusNames: Record<string, string> = {
  NOT_REQUIRED: 'Оплата при получении', PENDING: 'Ожидает оплаты',
  PAID: 'Оплачен', FAILED: 'Ошибка оплаты',
};

type OrderTab = 'pending' | 'accepted' | 'preparing' | 'ready' | 'delivering' | 'history';
type WorkspaceSection = 'orders' | 'menu';
type EditableHour = { dayOfWeek: number; open: boolean; openTime: string; closeTime: string };

function editableHours(workspace?: RestaurantWorkspace): EditableHour[] {
  const existingHours = new Map((workspace?.restaurant.restaurantHours ?? []).map((hour) => [hour.dayOfWeek, hour]));
  return days.map(({ value }) => {
    const hour = existingHours.get(value);
    return { dayOfWeek: value, open: Boolean(hour), openTime: hour?.openTime ?? '10:00', closeTime: hour?.closeTime ?? '22:00' };
  });
}

export function RestaurantWorkspaceView() {
  const [orders, setOrders] = useState<OpsOrder[]>([]);
  const [workspaces, setWorkspaces] = useState<RestaurantWorkspace[]>([]);
  const [restaurantId, setRestaurantId] = useState('');
  const [section, setSection] = useState<WorkspaceSection>('orders');
  const [tab, setTab] = useState<OrderTab>('pending');
  const [hours, setHours] = useState<EditableHour[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [busy, setBusy] = useState<boolean>(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const selectedRestaurantRef = useRef('');
  const requestedRestaurantRef = useRef('');

  const refresh = useCallback(async () => {
    try {
      const [nextOrders, nextWorkspaces] = await Promise.all([
        restaurantApi.getOrders(), restaurantApi.getWorkspace(),
      ]);
      setOrders(nextOrders);
      setWorkspaces(nextWorkspaces);
      if (!selectedRestaurantRef.current && nextWorkspaces[0]) {
        const requestedRestaurant = nextWorkspaces.find(
          ({ restaurant }) => restaurant.id === requestedRestaurantRef.current,
        );
        const initialWorkspace = requestedRestaurant ?? nextWorkspaces[0];
        selectedRestaurantRef.current = initialWorkspace.restaurant.id;
        setRestaurantId(selectedRestaurantRef.current);
        setHours(editableHours(initialWorkspace));
      }
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось загрузить кабинет ресторана');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    requestedRestaurantRef.current =
      new URLSearchParams(window.location.search).get('restaurantId') ?? '';
    void refresh();
    const timer = window.setInterval(() => void refresh(), 15000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const workspace = workspaces.find(({ restaurant }) => restaurant.id === restaurantId) ?? workspaces[0];
  const selectedRestaurantId = workspace?.restaurant.id ?? '';
  const isManager = workspace?.role === 'MANAGER';

  const selectedOrders = useMemo(() => orders.filter((order) => order.restaurant.id === selectedRestaurantId), [orders, selectedRestaurantId]);
  const counts = useMemo(() => ({
    pending: selectedOrders.filter((order) => order.status === 'PENDING').length,
    accepted: selectedOrders.filter((order) => order.status === 'ACCEPTED').length,
    preparing: selectedOrders.filter((order) => order.status === 'PREPARING').length,
    ready: selectedOrders.filter((order) => order.status === 'READY').length,
    delivering: selectedOrders.filter((order) => order.status === 'DELIVERING').length,
    history: selectedOrders.filter((order) => order.status === 'COMPLETED' || order.status === 'CANCELLED').length,
  }), [selectedOrders]);
  const visibleOrders = selectedOrders.filter((order) => {
    if (tab === 'pending') return order.status === 'PENDING';
    if (tab === 'accepted') return order.status === 'ACCEPTED';
    if (tab === 'preparing') return order.status === 'PREPARING';
    if (tab === 'ready') return order.status === 'READY';
    if (tab === 'delivering') return order.status === 'DELIVERING';
    return order.status === 'COMPLETED' || order.status === 'CANCELLED';
  });

  const run = async (operation: () => Promise<unknown>, successMessage?: string) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await operation();
      await refresh();
      if (successMessage) setNotice(successMessage);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось выполнить действие');
    } finally {
      setBusy(false);
    }
  };

  const saveHours = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void run(() => restaurantApi.updateHours(selectedRestaurantId, hours
      .filter((hour) => hour.open)
      .map(({ dayOfWeek, openTime, closeTime }) => ({ dayOfWeek, openTime, closeTime }))), 'Расписание сохранено');
  };

  if (loading) return <p className="rounded-2xl border bg-white p-6 text-gray-600">Загружаем заказы и настройки ресторана…</p>;

  return <div className="space-y-8">
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-green-50 p-4 text-green-800">{notice}</p>}
    {workspaces.length === 0 ? <p className="rounded-2xl border bg-white p-6 text-gray-600">Для аккаунта пока не назначен ресторан.</p> : <>
      {workspaces.length > 1 && <label className="flex flex-wrap items-center gap-3 font-medium">Ресторан
        <select value={selectedRestaurantId} onChange={(event) => { const next = workspaces.find(({ restaurant }) => restaurant.id === event.target.value); selectedRestaurantRef.current = event.target.value; setRestaurantId(event.target.value); setHours(editableHours(next)); setSection('orders'); }} className="min-w-56 rounded-xl border bg-white px-4 py-3">
          {workspaces.map(({ restaurant }) => <option key={restaurant.id} value={restaurant.id}>{restaurant.name}</option>)}
        </select>
      </label>}
      {workspaces.length === 1 && <p className="text-lg font-semibold">Ресторан: {workspaces[0].restaurant.name}</p>}

      {isManager && <div role="tablist" aria-label="Разделы кабинета ресторана" className="flex flex-wrap gap-2">
        {([['orders', 'Заказы'], ['menu', 'Меню']] as const).map(([value, label]) => (
          <button key={value} type="button" role="tab" aria-selected={section === value} onClick={() => setSection(value)} className={`cursor-pointer rounded-full px-5 py-2.5 font-semibold ${section === value ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            {label}
          </button>
        ))}
      </div>}

      {isManager && section === 'menu' && workspace && <RestaurantMenuWorkspace restaurantId={selectedRestaurantId} canEdit />}

      {section === 'orders' && <>
      {isManager && workspace && <section className="rounded-2xl border bg-white p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div><h2 className="text-xl font-semibold">Работа ресторана</h2><p className="mt-1 text-sm text-gray-600">Изменения влияют на приём новых заказов.</p></div>
          <label className="flex items-center gap-3 font-medium">Приём заказов
            <select value={workspace.restaurant.status} disabled={busy} onChange={(event) => void run(() => restaurantApi.updateStatus(selectedRestaurantId, event.target.value))} className="rounded-xl border bg-white px-3 py-2">
              <option value="OPEN">Открыт</option><option value="BUSY">Высокая загрузка</option><option value="CLOSED">Закрыт</option>
            </select>
          </label>
        </div>
        <form onSubmit={saveHours}>
          <h3 className="mb-3 font-semibold">Расписание работы</h3>
          <div className="divide-y rounded-xl border">
            {hours.map((hour) => <div key={hour.dayOfWeek} className="grid gap-3 p-3 sm:grid-cols-[1fr_auto_auto] sm:items-center">
              <label className="flex items-center gap-3"><input type="checkbox" checked={hour.open} disabled={busy} onChange={(event) => setHours((current) => current.map((entry) => entry.dayOfWeek === hour.dayOfWeek ? { ...entry, open: event.target.checked } : entry))} className="size-4 accent-orange-500" />{days.find((day) => day.value === hour.dayOfWeek)?.label}</label>
              <label className="flex items-center gap-2 text-sm text-gray-600">Открытие<input aria-label={`Время открытия: ${days.find((day) => day.value === hour.dayOfWeek)?.label}`} type="time" value={hour.openTime} disabled={busy || !hour.open} onChange={(event) => setHours((current) => current.map((entry) => entry.dayOfWeek === hour.dayOfWeek ? { ...entry, openTime: event.target.value } : entry))} className="rounded-lg border px-2 py-1.5 text-gray-900" /></label>
              <label className="flex items-center gap-2 text-sm text-gray-600">Закрытие<input aria-label={`Время закрытия: ${days.find((day) => day.value === hour.dayOfWeek)?.label}`} type="time" value={hour.closeTime} disabled={busy || !hour.open} onChange={(event) => setHours((current) => current.map((entry) => entry.dayOfWeek === hour.dayOfWeek ? { ...entry, closeTime: event.target.value } : entry))} className="rounded-lg border px-2 py-1.5 text-gray-900" /></label>
            </div>)}
          </div>
          <button type="submit" disabled={busy} className="mt-4 rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-50">Сохранить расписание</button>
        </form>
      </section>}

      {!isManager && <p className="rounded-xl bg-blue-50 p-4 text-blue-900">Роль «Кухня»: можно обрабатывать заказы. Настройки ресторана доступны менеджеру.</p>}

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="text-2xl font-bold">Заказы ресторана</h2><p className="mt-1 text-sm text-gray-600">Список обновляется автоматически каждые 15 секунд.</p></div>
        </div>
        <div role="tablist" aria-label="Фильтр заказов" className="mb-4 flex flex-wrap gap-2">
          {([['pending', 'Новые'], ['accepted', 'Ждут кухни'], ['preparing', 'Готовятся'], ['ready', 'Готовы · ждут курьера'], ['delivering', 'В пути'], ['history', 'История']] as const).map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={tab === value} onClick={() => setTab(value)} className={`rounded-full px-4 py-2 font-medium ${tab === value ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>{label} <span className="ml-1 opacity-80">{counts[value]}</span></button>)}
        </div>
        {visibleOrders.length === 0 ? <p className="rounded-2xl border bg-white p-6 text-gray-600">В этом разделе пока нет заказов.</p> : <div className="space-y-4">{visibleOrders.map((order) => <RestaurantOrderCard key={order.id} order={order} role={workspace?.role ?? 'KITCHEN'} busy={busy} onStatus={(status) => void run(() => restaurantApi.updateOrderStatus(order.id, status))} onResolveIssue={(decision) => void run(() => restaurantApi.resolveKitchenIssue(order.id, decision), decision === 'CONTINUE' ? 'Заказ оставлен в работе кухни' : 'Заказ отменён')} />)}</div>}
      </section>
      </>}
    </>}
  </div>;
}

function RestaurantOrderCard({ order, role, busy, onStatus, onResolveIssue }: { order: OpsOrder; role: 'MANAGER' | 'KITCHEN'; busy: boolean; onStatus: (status: string) => void; onResolveIssue: (decision: 'CONTINUE' | 'CANCEL') => void }) {
  const paymentMethod = order.orderGroup?.paymentMethod;
  const paymentStatus = order.orderGroup?.paymentStatus;
  const onlinePaymentPending = paymentMethod === 'ONLINE' && paymentStatus !== 'PAID' && paymentStatus !== 'FAILED';
  const canAccept = paymentMethod !== 'ONLINE' || paymentStatus === 'PAID';
  const canCancel = role === 'MANAGER' && (paymentMethod !== 'ONLINE' || paymentStatus === 'FAILED');
  const openKitchenIssue = order.kitchenIssues?.[0];
  const address = order.orderGroup ? [
    `${order.orderGroup.street ?? ''} ${order.orderGroup.house ?? ''}`.trim(),
    order.orderGroup.apartment ? `кв. ${order.orderGroup.apartment}` : '',
    order.orderGroup.entrance ? `подъезд ${order.orderGroup.entrance}` : '',
  ].filter(Boolean).join(', ') : '';

  return <article className="rounded-2xl border bg-white p-5 sm:p-6">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h3 className="text-lg font-semibold">Заказ №{order.id.slice(-8).toUpperCase()}</h3><p className="mt-1 text-sm text-gray-600">{order.orderGroup?.createdAt ? new Date(order.orderGroup.createdAt).toLocaleString('ru-RU') : 'Время не указано'} · {orderStatusNames[order.status] ?? order.status}</p></div>
      <strong className="text-lg">{money(order.totalPrice)}</strong>
    </div>
    {openKitchenIssue && <section className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4" aria-label="Сообщение кухни">
      <h4 className="font-semibold text-red-900">Кухня сообщила о проблеме</h4>
      <p className="mt-1 text-red-900">{openKitchenIssue.reason}</p>
      <p className="mt-1 text-sm text-red-800">{openKitchenIssue.reportedBy?.name || openKitchenIssue.reportedBy?.email || 'Сотрудник кухни'} · {new Date(openKitchenIssue.createdAt).toLocaleString('ru-RU')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => onResolveIssue('CONTINUE')} className="cursor-pointer rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white disabled:opacity-50">Продолжить приготовление</button>
        {canCancel ? <button type="button" disabled={busy} onClick={() => onResolveIssue('CANCEL')} className="cursor-pointer rounded-lg border border-red-300 px-4 py-2 font-semibold text-red-800 disabled:opacity-50">Отменить заказ</button> : <p className="self-center text-sm text-red-800">Онлайн-оплату нужно сначала вернуть; пока отмена недоступна.</p>}
      </div>
    </section>}
    <div className="mt-4 grid gap-4 border-t pt-4 md:grid-cols-2">
      <div><h4 className="font-medium">Состав заказа</h4><ul className="mt-2 space-y-1 text-sm text-gray-700">{order.items.map((item) => <li key={item.id}>{item.itemName} · {item.variantName} × {item.quantity} — {money(item.price * item.quantity)}{item.removedIngredients.length > 0 && <span className="block text-orange-800">Без: {item.removedIngredients.map(({ name }) => name).join(', ')}</span>}</li>)}</ul></div>
      <div className="space-y-1 text-sm text-gray-700">
        <p><span className="text-gray-500">Клиент:</span> {order.orderGroup?.customerName || 'Не указано'}{order.orderGroup?.phone ? ` · ${order.orderGroup.phone}` : ''}</p>
        {address && <p><span className="text-gray-500">Адрес:</span> {address}</p>}
        {order.orderGroup?.comment && <p><span className="text-gray-500">Комментарий:</span> {order.orderGroup.comment}</p>}
        <p><span className="text-gray-500">Оплата:</span> {paymentMethodNames[paymentMethod ?? ''] ?? 'Не указано'} · {paymentStatusNames[paymentStatus ?? ''] ?? 'Статус неизвестен'}</p>
        <p><span className="text-gray-500">Ориентир доставки:</span> {order.orderGroup?.deliveryMinMinutes ?? '—'}–{order.orderGroup?.deliveryMaxMinutes ?? '—'} мин.</p>
        {(order.status === 'READY' || order.status === 'DELIVERING') && <p><span className="text-gray-500">Доставка:</span> {order.status === 'DELIVERING' ? `Курьер ${order.delivery?.courier?.user.name || 'назначен'} забрал заказ и в пути` : order.delivery?.courier?.user.name ? `Курьер ${order.delivery.courier.user.name} назначен` : 'Ожидает назначения курьера'}</p>}
      </div>
    </div>
    {onlinePaymentPending && order.status === 'PENDING' && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Дождитесь результата онлайн-оплаты, прежде чем принимать заказ.</p>}
    {(order.status === 'PENDING' || order.status === 'ACCEPTED' || order.status === 'PREPARING') && <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
      {order.status === 'PENDING' && role === 'MANAGER' && <button type="button" disabled={busy || !canAccept} onClick={() => onStatus('ACCEPTED')} className="cursor-pointer rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">Принять заказ</button>}
      {role === 'KITCHEN' && order.status === 'ACCEPTED' && <button type="button" disabled={busy} onClick={() => onStatus('PREPARING')} className="cursor-pointer rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white disabled:opacity-50">Начать готовить</button>}
      {role === 'KITCHEN' && order.status === 'PREPARING' && <button type="button" disabled={busy} onClick={() => onStatus('READY')} className="cursor-pointer rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white disabled:opacity-50">Заказ готов</button>}
      {order.status === 'PENDING' && canCancel && <button type="button" disabled={busy} onClick={() => onStatus('CANCELLED')} className="cursor-pointer rounded-lg border border-orange-300 px-4 py-2 font-semibold text-orange-700 disabled:opacity-50">Отменить</button>}
      {(order.status === 'ACCEPTED' || order.status === 'PREPARING') && role === 'MANAGER' && canCancel && !openKitchenIssue && <button type="button" disabled={busy} onClick={() => onStatus('CANCELLED')} className="cursor-pointer rounded-lg border border-orange-300 px-4 py-2 font-semibold text-orange-700 disabled:opacity-50">Отменить</button>}
    </div>}
  </article>;
}
