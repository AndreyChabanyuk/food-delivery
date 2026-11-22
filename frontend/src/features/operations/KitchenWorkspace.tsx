'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import type { OpsOrder } from './api';
import {
  useKitchenOrders,
  useKitchenWorkspace,
  useReportKitchenIssue,
  useUpdateKitchenOrderStatus,
} from './api/useKitchenWorkspace';

export function KitchenWorkspaceView() {
  const workspaceQuery = useKitchenWorkspace();
  const ordersQuery = useKitchenOrders();
  const statusMutation = useUpdateKitchenOrderStatus();
  const issueMutation = useReportKitchenIssue();
  const [restaurantId, setRestaurantId] = useState('');
  const workspaces = workspaceQuery.data ?? [];
  const orders = ordersQuery.data ?? [];

  if (workspaceQuery.isLoading || ordersQuery.isLoading) {
    return <p className="rounded-2xl border bg-white p-6 text-gray-600">Загружаем очередь кухни…</p>;
  }

  if (workspaceQuery.isError || ordersQuery.isError) {
    const message = workspaceQuery.error?.message ?? ordersQuery.error?.message ?? 'Не удалось загрузить очередь кухни';
    return <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{message}</p>;
  }

  const requestedId = typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('restaurantId');
  const selectedWorkspace = workspaces.find(({ restaurant }) => restaurant.id === restaurantId)
    ?? workspaces.find(({ restaurant }) => restaurant.id === requestedId)
    ?? workspaces[0];
  const selectedOrders = orders.filter(({ restaurant }) => restaurant.id === selectedWorkspace?.restaurant.id);
  const acceptedOrders = selectedOrders.filter(({ status }) => status === 'ACCEPTED');
  const preparingOrders = selectedOrders.filter(({ status }) => status === 'PREPARING');
  const mutationError = statusMutation.error?.message ?? issueMutation.error?.message;
  const busy = statusMutation.isPending || issueMutation.isPending;

  return (
    <div className="space-y-6">
      {workspaces.length > 1 ? (
        <label className="flex flex-wrap items-center gap-3 font-medium">
          Ресторан
          <select
            value={selectedWorkspace?.restaurant.id ?? ''}
            onChange={(event) => setRestaurantId(event.target.value)}
            className="min-w-56 rounded-xl border bg-white px-4 py-3"
          >
            {workspaces.map(({ restaurant }) => (
              <option key={restaurant.id} value={restaurant.id}>{restaurant.name}</option>
            ))}
          </select>
        </label>
      ) : selectedWorkspace ? (
        <p className="text-lg font-semibold">Ресторан: {selectedWorkspace.restaurant.name}</p>
      ) : null}

      <div>
        <h2 className="text-2xl font-bold">Очередь кухни</h2>
        <p className="mt-1 text-gray-600">Заказы появляются здесь после того, как менеджер принял их. Очередь обновляется каждые 10 секунд.</p>
      </div>

      {mutationError && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{mutationError}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <QueueCount title="Ожидают приготовления" count={acceptedOrders.length} />
        <QueueCount title="Готовятся" count={preparingOrders.length} />
      </div>

      {selectedOrders.length === 0 ? (
        <p className="rounded-2xl border bg-white p-6 text-gray-600">Принятых заказов пока нет.</p>
      ) : (
        <div className="space-y-4">
          {selectedOrders.map((order) => (
            <KitchenOrderCard
              key={order.id}
              order={order}
              busy={busy}
              onStatus={(status) => statusMutation.mutate({ orderId: order.id, status })}
              onReport={(reason, onSuccess) => issueMutation.mutate({ orderId: order.id, reason }, { onSuccess })}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function QueueCount({ title, count }: { title: string; count: number }) {
  return (
    <section className="rounded-2xl border bg-white p-5">
      <p className="text-sm text-gray-600">{title}</p>
      <p className="mt-1 text-3xl font-bold">{count}</p>
    </section>
  );
}

function KitchenOrderCard({
  order,
  busy,
  onStatus,
  onReport,
}: {
  order: OpsOrder;
  busy: boolean;
  onStatus: (status: string) => void;
  onReport: (reason: string, onSuccess: () => void) => void;
}) {
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState('');
  const openIssue = order.kitchenIssues?.[0];

  const submitIssue = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onReport(reason.trim(), () => {
      setReason('');
      setReporting(false);
    });
  };

  return (
    <article className="rounded-2xl border bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Заказ №{order.id.slice(-8).toUpperCase()}</h3>
          <p className="mt-1 text-sm text-gray-600">
            {order.orderGroup?.createdAt ? new Date(order.orderGroup.createdAt).toLocaleString('ru-RU') : 'Время не указано'}
            {' · '}{order.status === 'ACCEPTED' ? 'Ожидает приготовления' : 'Готовится'}
          </p>
        </div>
        <span className="rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-800">
          {order.status === 'ACCEPTED' ? 'Новый на кухню' : 'В работе'}
        </span>
      </div>

      <ul className="mt-4 space-y-2 border-t pt-4">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-3">
            <span>{item.itemName} · {item.variantName}{item.removedIngredients.length > 0 && <span className="block text-sm text-orange-800">Без: {item.removedIngredients.map(({ name }) => name).join(', ')}</span>}</span>
            <strong className="shrink-0">× {item.quantity}</strong>
          </li>
        ))}
      </ul>
      {order.orderGroup?.comment && (
        <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
          Комментарий клиента: {order.orderGroup.comment}
        </p>
      )}

      {openIssue && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
          Сообщение отправлено менеджеру: {openIssue.reason}. Дождитесь решения, прежде чем продолжить готовить.
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
        {!openIssue && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => onStatus(order.status === 'ACCEPTED' ? 'PREPARING' : 'READY')}
              className="cursor-pointer rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {order.status === 'ACCEPTED' ? 'Начать готовить' : 'Заказ готов'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setReporting((value) => !value)}
              className="cursor-pointer rounded-lg border border-red-200 px-4 py-2 font-semibold text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {reporting ? 'Скрыть сообщение' : 'Сообщить о проблеме'}
            </button>
          </>
        )}
      </div>

      {reporting && !openIssue && (
        <form onSubmit={submitIssue} className="mt-4 space-y-3">
          <label className="block space-y-1 text-sm font-medium">
            <span>Опишите, что мешает приготовить заказ</span>
            <textarea
              required
              minLength={5}
              maxLength={1000}
              rows={3}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="w-full rounded-lg border px-3 py-2"
              placeholder="Например: закончилась моцарелла для одной из позиций"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="cursor-pointer rounded-lg border border-red-300 px-4 py-2 font-semibold text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Отправить менеджеру
          </button>
        </form>
      )}
    </article>
  );
}
