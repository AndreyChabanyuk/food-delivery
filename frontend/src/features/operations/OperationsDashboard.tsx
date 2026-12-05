"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useCurrentUser } from "@/features/auth/api/useCurrentUser";
import { AdminOverview } from "./AdminOverview";
import { AdminShell } from "./AdminShell";
import {
  AdminData,
  CourierDelivery,
  OpsOrder,
  adminApi,
  courierApi,
  restaurantApi,
} from "./api";
import { RestaurantWorkspaceView } from "./RestaurantWorkspace";
import { CourierApplications } from "./CourierApplications";
import { KitchenWorkspaceView } from "./KitchenWorkspace";
import OrderTrackingMap from "@/features/orders/components/OrderTrackingMap";
import { DeliveryChat } from "@/features/chat/components/DeliveryChat";

const money = (amount: number) =>
  `${new Intl.NumberFormat("ru-RU").format(amount)} ₽`;
const statusNames: Record<string, string> = {
  PENDING: "Ожидает подтверждения",
  ACCEPTED: "Принят, ждёт начала на кухне",
  PREPARING: "Готовится на кухне",
  READY: "Готов",
  DELIVERING: "В пути",
  COMPLETED: "Доставлен",
  CANCELLED: "Отменён",
};
const staffRoleNames: Record<string, string> = {
  MANAGER: "Менеджер",
  KITCHEN: "Кухня",
};
const deliveryStatusNames: Record<string, string> = {
  ASSIGNED: "Ожидает вашего подтверждения",
  ACCEPTED: "Вы приняли доставку",
  PICKED_UP: "Заказ забран из ресторана",
  DELIVERED: "Доставлено клиенту",
  CANCELLED: "Доставка отменена",
};

export default function OperationsDashboard() {
  const pathname = usePathname();
  const kind = pathname.startsWith("/admin")
    ? "admin"
    : pathname.startsWith("/courier")
      ? "courier"
      : pathname.startsWith("/kitchen")
        ? "kitchen"
        : "restaurant";
  const { data: user, isPending: loadingUser } = useCurrentUser();
  const [admin, setAdmin] = useState<AdminData | null>(null);
  const [deliveries, setDeliveries] = useState<CourierDelivery[]>([]);
  const [deliveryHistory, setDeliveryHistory] = useState<CourierDelivery[]>([]);
  const [deliveryView, setDeliveryView] = useState<"active" | "history">(
    "active",
  );
  const [courierOnline, setCourierOnline] = useState(false);
  const [emailByRestaurant, setEmailByRestaurant] = useState<
    Record<string, string>
  >({});
  const [roleByRestaurant, setRoleByRestaurant] = useState<
    Record<string, string>
  >({});
  const [courierEmail, setCourierEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    setError("");
    try {
      if (kind === "admin") setAdmin(await adminApi.getDashboard());
      if (kind === "courier") {
        const [nextDeliveries, history, status] = await Promise.all([
          courierApi.getDeliveries(),
          courierApi.getDeliveryHistory(),
          courierApi.getStatus(),
        ]);
        setDeliveries(nextDeliveries);
        setDeliveryHistory(history);
        setCourierOnline(status.isOnline);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка загрузки");
    }
  }, [kind]);
  useEffect(() => {
    if (!user || kind === "restaurant" || kind === "kitchen") return;
    void refresh();
    const timer = window.setInterval(() => void refresh(), 15000);
    return () => window.clearInterval(timer);
  }, [kind, refresh, user]);

  const run = async (operation: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await operation();
      await refresh();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Не удалось выполнить действие",
      );
    } finally {
      setBusy(false);
    }
  };

  const reviewCourierApplication = (
    applicationId: string,
    status: "APPROVED" | "REJECTED",
  ) => {
    void run(() => adminApi.reviewCourierApplication(applicationId, status));
  };

  const setCourierAvailability = async (isOnline: boolean) => {
    setBusy(true);
    setError("");
    try {
      if (!isOnline) {
        await courierApi.updateAvailability(false, 0, 0);
      } else {
        if (!navigator.geolocation)
          throw new Error("Браузер не поддерживает определение геопозиции");
        const position = await new Promise<GeolocationPosition>(
          (resolve, reject) => {
            navigator.geolocation.getCurrentPosition(
              resolve,
              () =>
                reject(
                  new Error(
                    "Разрешите доступ к геопозиции, чтобы выйти на линию",
                  ),
                ),
              { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
            );
          },
        );
        await courierApi.updateAvailability(
          true,
          position.coords.latitude,
          position.coords.longitude,
        );
      }
      setCourierOnline(isOnline);
      await refresh();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Не удалось изменить статус курьера",
      );
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (kind !== "courier" || !user || !courierOnline) return;
    const updatePosition = () =>
      navigator.geolocation?.getCurrentPosition(
        ({ coords }) => {
          void courierApi
            .updateLocation(coords.latitude, coords.longitude)
            .catch(() => setCourierOnline(false));
        },
        () => undefined,
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 10000 },
      );
    updatePosition();
    const timer = window.setInterval(updatePosition, 30000);
    return () => window.clearInterval(timer);
  }, [kind, courierOnline, user]);

  if (loadingUser)
    return <main className="mx-auto max-w-5xl p-6">Загрузка кабинета…</main>;
  if (!user) return <Gate title="Войдите в аккаунт" />;
  const allowed =
    kind === "admin"
      ? user.role === "ADMIN"
      : kind === "courier"
        ? Boolean(user.courierId)
        : kind === "kitchen"
          ? user.restaurantStaff.some((staff) => staff.role === "KITCHEN")
          : user.restaurantStaff.some((staff) => staff.role === "MANAGER");
  if (!allowed) return <Gate title="Нет доступа к этому кабинету" />;

  const dashboardContent = (
    <>
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">
          {error}
        </p>
      )}
      {kind === "admin" && admin && (
        <>
          <AdminOverview data={admin} />
          <section
            id="restaurants"
            className="scroll-mt-24 rounded-2xl border bg-white p-5"
          >
            <h2 className="mb-4 text-xl font-semibold">Рестораны и доступы</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {admin.restaurants.map((restaurant) => (
                <article
                  key={restaurant.id}
                  className="rounded-xl bg-gray-50 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-semibold">{restaurant.name}</h3>
                    <select
                      aria-label={`Доступность ресторана ${restaurant.name}`}
                      value={restaurant.status}
                      disabled={busy}
                      onChange={(e) =>
                        void run(() =>
                          adminApi.updateRestaurantStatus(
                            restaurant.id,
                            e.target.value,
                          ),
                        )
                      }
                      className="rounded-lg border bg-white px-2 py-1 text-sm"
                    >
                      <option value="OPEN">Открыт</option>
                      <option value="BUSY">Загружен</option>
                      <option value="CLOSED">Закрыт</option>
                      <option value="OFFLINE">Недоступен</option>
                    </select>
                  </div>
                  <p className="mt-2 text-sm text-gray-600">
                    Оценка: {restaurant.rating === null ? 'пока нет' : `${restaurant.rating.toFixed(1)} из 5`} · отзывов: {restaurant.ratingCount}
                  </p>
                  {restaurant.reviews.length > 0 && <ul className="mt-2 space-y-1 rounded-lg bg-white p-2 text-xs text-gray-600" aria-label={`Последние отзывы: ${restaurant.name}`}>
                    {restaurant.reviews.map((review) => <li key={review.id}><span className="font-semibold text-amber-700">★ {review.rating}/5</span> · {review.user.name || 'Покупатель'}: {review.text || 'Без комментария'}</li>)}
                  </ul>}
                  {restaurant.staff
                    .filter((staff) => staff.user.email.toLowerCase() === user.email.toLowerCase())
                    .map((staff) => (
                      <Link
                        key={staff.id}
                        href={{ pathname: staff.role === "KITCHEN" ? "/kitchen" : "/restaurant", query: { restaurantId: restaurant.id } }}
                        className="mt-3 mr-2 inline-flex rounded-lg border border-orange-300 px-3 py-2 text-sm font-medium text-orange-700 hover:bg-orange-50"
                      >
                        {staff.role === "KITCHEN" ? "Открыть кабинет кухни" : "Открыть кабинет ресторана"}
                      </Link>
                    ))}
                  <form
                    className="my-3 grid grid-cols-2 gap-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const data = new FormData(event.currentTarget);
                      const latitude = Number(data.get("latitude"));
                      const longitude = Number(data.get("longitude"));
                      void run(() =>
                        adminApi.updateRestaurantLocation(
                          restaurant.id,
                          latitude,
                          longitude,
                        ),
                      );
                    }}
                  >
                    <input
                      name="latitude"
                      type="number"
                      step="any"
                      min="-90"
                      max="90"
                      required
                      defaultValue={restaurant.latitude ?? ""}
                      placeholder={"Широта ресторана"}
                      aria-label={`Широта ресторана ${restaurant.name}`}
                      className="min-w-0 rounded-lg border px-3 py-2 text-sm"
                    />
                    <input
                      name="longitude"
                      type="number"
                      step="any"
                      min="-180"
                      max="180"
                      required
                      defaultValue={restaurant.longitude ?? ""}
                      placeholder={"Долгота ресторана"}
                      aria-label={`Долгота ресторана ${restaurant.name}`}
                      className="min-w-0 rounded-lg border px-3 py-2 text-sm"
                    />
                    <button
                      disabled={busy}
                      className="col-span-2 rounded-lg border border-orange-300 px-3 py-2 text-sm font-medium text-orange-700"
                    >
                      Сохранить координаты
                    </button>
                    <p className="col-span-2 text-xs text-gray-500">
                      Нужны координаты адреса ресторана для назначения
                      ближайшего курьера.
                    </p>
                  </form>
                  <ul className="my-3 space-y-1 text-sm">
                    {restaurant.staff.map((staff) => (
                      <li
                        key={staff.id}
                        className="flex items-center justify-between gap-2"
                      >
                        {staff.user.name || staff.user.email} · {staffRoleNames[staff.role] || staff.role}
                        <button
                          disabled={busy}
                          onClick={() =>
                            void run(() =>
                              adminApi.removeRestaurantStaff(
                                restaurant.id,
                                staff.id,
                              ),
                            )
                          }
                          className="text-red-600"
                        >
                          Убрать
                        </button>
                      </li>
                    ))}
                  </ul>
                  <form
                    className="flex flex-wrap gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const email = emailByRestaurant[restaurant.id] || "";
                      const role = roleByRestaurant[restaurant.id] || "MANAGER";
                      void run(() =>
                        adminApi.assignRestaurantStaff(
                          restaurant.id,
                          email,
                          role,
                        ),
                      );
                    }}
                  >
                    <input
                      required
                      type="email"
                      placeholder="Email существующего аккаунта"
                      value={emailByRestaurant[restaurant.id] || ""}
                      onChange={(e) =>
                        setEmailByRestaurant({
                          ...emailByRestaurant,
                          [restaurant.id]: e.target.value,
                        })
                      }
                      className="min-w-40 flex-1 rounded-lg border px-3 py-2"
                    />
                    <select
                      aria-label="Роль в ресторане"
                      value={roleByRestaurant[restaurant.id] || "MANAGER"}
                      onChange={(e) =>
                        setRoleByRestaurant({
                          ...roleByRestaurant,
                          [restaurant.id]: e.target.value,
                        })
                      }
                      className="rounded-lg border px-2"
                    >
                      <option value="MANAGER">Менеджер</option>
                      <option value="KITCHEN">Кухня</option>
                    </select>
                    <button
                      disabled={busy}
                      className="rounded-lg bg-orange-500 px-3 py-2 text-white"
                    >
                      Назначить
                    </button>
                  </form>
                </article>
              ))}
            </div>
          </section>
          <section
            id="couriers"
            className="scroll-mt-24 rounded-2xl border bg-white p-5"
          >
            <h2 className="mb-3 text-xl font-semibold">Курьеры</h2>
            <form
              className="mb-4 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void run(() => adminApi.registerCourier(courierEmail));
                setCourierEmail("");
              }}
            >
              <input
                required
                type="email"
                placeholder="Email существующего аккаунта"
                value={courierEmail}
                onChange={(e) => setCourierEmail(e.target.value)}
                className="min-w-0 flex-1 rounded-lg border px-3 py-2"
              />
              <button
                disabled={busy}
                className="rounded-lg bg-orange-500 px-4 text-white"
              >
                Добавить курьера
              </button>
            </form>
            <ul className="space-y-2">
              {admin.couriers.map((courier) => (
                <li key={courier.id} className="flex justify-between">
                  <span>
                    {courier.user.courierApplication?.fullName || courier.user.name || courier.user.email}
                    <small className="ml-2 text-gray-600">Курьер</small>
                    {courier.user.courierApplication?.phone && (
                      <small className="ml-2 text-gray-500">{courier.user.courierApplication.phone}</small>
                    )}
                    <small className="ml-2 text-amber-700">
                      {courier.ratingCount > 0 ? `★ ${courier.rating?.toFixed(1)} (${courier.ratingCount})` : 'Пока нет оценок'}
                    </small>
                    <small
                      className={`ml-2 ${courier.isOnline && courier.locationUpdatedAt && Date.now() - new Date(courier.locationUpdatedAt).getTime() < 90000 ? "text-emerald-700" : "text-gray-500"}`}
                    >
                      {courier.isOnline &&
                      courier.locationUpdatedAt &&
                      Date.now() -
                        new Date(courier.locationUpdatedAt).getTime() <
                        90000
                        ? "На линии"
                        : "Не в сети"}
                    </small>
                    {courier.reviews.length > 0 && <span className="mt-1 block max-w-xl text-xs text-gray-500">
                      {courier.reviews.map((review) => `${review.rating}/5${review.text ? ` — ${review.text}` : ''}`).join(' · ')}
                    </span>}
                  </span>
                  <button
                    disabled={busy}
                    onClick={() =>
                      void run(() => adminApi.deactivateCourier(courier.id))
                    }
                    className="text-red-600"
                  >
                    Отключить
                  </button>
                </li>
              ))}
            </ul>
            <CourierApplications
              applications={admin.courierApplications}
              busy={busy}
              review={reviewCourierApplication}
            />
          </section>
          <section id="orders" className="scroll-mt-24">
            <h2 className="mb-3 text-xl font-semibold">
              Активные заказы по ресторанам
            </h2>
            <OrderList
              orders={admin.orders}
              admin
              couriers={admin.couriers}
              busy={busy}
              act={run}
            />
          </section>
        </>
      )}
      {kind === "restaurant" && <RestaurantWorkspaceView />}
      {kind === "kitchen" && <KitchenWorkspaceView />}
      {kind === "courier" && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Доступность</h2>
              <p className="text-sm text-gray-600">
                {courierOnline
                  ? "Вы на линии. Система автоматически назначает заказ ближайшему свободному курьеру"
                  : "Выйдите на линию, чтобы получать предложения рядом с вами"}
              </p>
            </div>
            <ActionButton
              busy={busy}
              onClick={() => void setCourierAvailability(!courierOnline)}
            >
              {courierOnline ? "Завершить смену" : "Выйти на линию"}
            </ActionButton>
          </div>
          <div className="flex gap-2 border-b border-gray-200">
            <button
              type="button"
              aria-pressed={deliveryView === "active"}
              onClick={() => setDeliveryView("active")}
              className={`cursor-pointer border-b-2 px-4 py-2 font-semibold ${deliveryView === "active" ? "border-orange-500 text-orange-700" : "border-transparent text-gray-500"}`}
            >
              Текущие доставки{" "}
              <span className="ml-1 text-sm">{deliveries.length}</span>
            </button>
            <button
              type="button"
              aria-pressed={deliveryView === "history"}
              onClick={() => setDeliveryView("history")}
              className={`cursor-pointer border-b-2 px-4 py-2 font-semibold ${deliveryView === "history" ? "border-orange-500 text-orange-700" : "border-transparent text-gray-500"}`}
            >
              История доставок{" "}
              <span className="ml-1 text-sm">{deliveryHistory.length}</span>
            </button>
          </div>
          {deliveryView === "active" ? (
            <>
              {deliveries.length === 0 && (
                <div className="space-y-2 rounded-xl bg-gray-50 p-6 text-gray-600">
                  <p className="font-medium text-gray-800">Сейчас вам не назначены доставки.</p>
                  <p>Готовые заказы не показываются всем курьерам: система предлагает каждый заказ одному ближайшему свободному курьеру. Если заказ долго ждёт назначения, администратору нужно проверить, сохранены ли координаты ресторана.</p>
                </div>
              )}
              {deliveries.map((delivery) => (
                <CourierDeliveryCard
                  key={delivery.id}
                  delivery={delivery}
                  busy={busy}
                  run={run}
                />
              ))}
            </>
          ) : (
            <>
              {deliveryHistory.length === 0 && (
                <p className="rounded-xl bg-gray-50 p-6 text-gray-600">
                  Завершённых доставок пока нет.
                </p>
              )}
              {deliveryHistory.map((delivery) => (
                <CourierDeliveryCard
                  key={delivery.id}
                  delivery={delivery}
                  history
                />
              ))}
            </>
          )}
        </section>
      )}
    </>
  );

  if (kind === "admin") {
    return (
      <AdminShell name={user.name || user.email} email={user.email}>
        {dashboardContent}
      </AdminShell>
    );
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500">{user.name || user.email}</p>
          <h1 className="text-3xl font-bold">
            {kind === "courier" ? "Кабинет курьера" : kind === "kitchen" ? "Кабинет кухни" : "Кабинет ресторана"}
          </h1>
        </div>
        <nav className="flex gap-4 text-orange-600">
          <Link href="/profile">Профиль</Link>
          <Link href="/">На главную</Link>
        </nav>
      </div>
      {dashboardContent}
    </main>
  );
}

function OrderList({
  orders,
  admin = false,
  couriers = [],
  busy,
  act,
  canManage = () => false,
}: {
  orders: OpsOrder[];
  admin?: boolean;
  couriers?: NonNullable<AdminData>["couriers"];
  busy: boolean;
  act: (fn: () => Promise<unknown>) => Promise<void>;
  canManage?: (restaurantId: string) => boolean;
}) {
  if (!orders.length)
    return (
      <p className="rounded-xl bg-gray-50 p-6 text-gray-600">
        Активных заказов пока нет.
      </p>
    );
  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <article key={order.id} className="rounded-2xl border bg-white p-5">
          <div className="flex flex-wrap justify-between gap-2">
            <div>
              <h3 className="text-lg font-semibold">
                {order.restaurant.name} ·{" "}
                {order.orderGroup?.customerName || "Заказ"} ·{" "}
                {money(order.totalPrice)}
              </h3>
              <p className="text-gray-500">
                {statusNames[order.status] || order.status} ·{" "}
                {order.orderGroup?.paymentMethod || "—"} /{" "}
                {order.orderGroup?.paymentStatus || "—"}
              </p>
            </div>
            <p className="text-sm text-gray-600">
              {order.orderGroup?.deliveryMinMinutes ?? "—"}–
              {order.orderGroup?.deliveryMaxMinutes ?? "—"} мин.
            </p>
          </div>
          <ul className="my-3 space-y-1 text-sm">
            {order.items.map((item) => (
              <li key={item.id}>
                {item.itemName} ({item.variantName}) × {item.quantity} —{" "}
                {money(item.price * item.quantity)}
              </li>
            ))}
          </ul>
          {order.orderGroup?.comment && (
            <p className="mb-3 text-sm">
              Комментарий: {order.orderGroup.comment}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {order.status === "PENDING" &&
              (admin || canManage(order.restaurant.id)) && (
                <>
                  <ActionButton
                    busy={busy}
                    onClick={() =>
                      void act(() =>
                        admin
                          ? adminApi.updateOrderStatus(order.id, "ACCEPTED")
                          : restaurantApi.updateOrderStatus(
                              order.id,
                              "ACCEPTED",
                            ),
                      )
                    }
                  >
                    Принять
                  </ActionButton>
                  <ActionButton
                    busy={busy}
                    subtle
                    onClick={() =>
                      void act(() =>
                        admin
                          ? adminApi.updateOrderStatus(order.id, "CANCELLED")
                          : restaurantApi.updateOrderStatus(
                              order.id,
                              "CANCELLED",
                            ),
                      )
                    }
                  >
                    Отменить
                  </ActionButton>
                </>
              )}
            {order.status === "ACCEPTED" && (
              <span className="self-center text-sm text-gray-600">
                Передан в очередь кухни · ждёт начала приготовления
              </span>
            )}
            {order.status === "PREPARING" && (
              <span className="self-center text-sm text-gray-600">
                Кухня готовит заказ
              </span>
            )}
            {admin && order.status === "READY" && (
              <select
                disabled={busy}
                defaultValue=""
                onChange={(e) =>
                  e.target.value &&
                  void act(() =>
                    adminApi.assignCourier(order.id, e.target.value),
                  )
                }
                className="rounded-lg border px-3 py-2"
              >
                <option value="">Назначить курьера</option>
                {couriers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.user.name || c.user.email}
                  </option>
                ))}
              </select>
            )}
            <span className="self-center text-sm text-gray-500">
              {order.delivery?.courier?.user.name ||
                (order.delivery?.courierId
                  ? "Курьер назначен"
                  : order.status === "READY"
                    ? "Ожидает курьера"
                    : "")}
            </span>
          </div>
        </article>
      ))}
    </div>
  );
}
function CourierDeliveryCard({
  delivery,
  busy = false,
  run,
  history = false,
}: {
  delivery: CourierDelivery;
  busy?: boolean;
  run?: (operation: () => Promise<unknown>) => Promise<void>;
  history?: boolean;
}) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const updateNow = () => setNow(Date.now());
    const initialUpdate = window.setTimeout(updateNow, 0);
    const interval = window.setInterval(updateNow, 30_000);
    return () => {
      window.clearTimeout(initialUpdate);
      window.clearInterval(interval);
    };
  }, []);
  const address = delivery.order.orderGroup
    ? `${delivery.order.orderGroup.street}, ${delivery.order.orderGroup.house}${delivery.order.orderGroup.apartment ? `, кв. ${delivery.order.orderGroup.apartment}` : ""}${delivery.order.orderGroup.entrance ? `, подъезд ${delivery.order.orderGroup.entrance}` : ""}`
    : "Адрес не указан";
  const canContactCustomer =
    delivery.status === "ACCEPTED" || delivery.status === "PICKED_UP";
  const date = delivery.deliveredAt || delivery.createdAt;
  const courier = delivery.courier;
  const restaurant = delivery.order.restaurant;
  const destination = delivery.order.orderGroup;
  const locationAge = courier?.locationUpdatedAt && now !== null
    ? now - new Date(courier.locationUpdatedAt).getTime()
    : null;
  const courierLocationIsFresh = Boolean(
    locationAge !== null && locationAge >= 0 && locationAge < 90_000,
  );
  const route = !history && courier &&
    courierLocationIsFresh &&
    courier.latitude !== null && courier.latitude !== undefined &&
    courier.longitude !== null && courier.longitude !== undefined &&
    restaurant.latitude !== null && restaurant.latitude !== undefined &&
    restaurant.longitude !== null && restaurant.longitude !== undefined &&
    destination?.latitude !== null && destination?.latitude !== undefined &&
    destination?.longitude !== null && destination?.longitude !== undefined
    ? {
        courier: { latitude: courier.latitude, longitude: courier.longitude },
        restaurant: { latitude: restaurant.latitude, longitude: restaurant.longitude },
        destination: { latitude: destination.latitude, longitude: destination.longitude },
        transport: courier.transport,
      }
    : null;

  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-lg font-semibold">
          {delivery.order.restaurant.name} · {money(delivery.order.totalPrice)}
        </h3>
        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${delivery.status === "DELIVERED" ? "bg-emerald-50 text-emerald-800" : delivery.status === "CANCELLED" ? "bg-red-50 text-red-700" : "bg-orange-50 text-orange-800"}`}
        >
          {deliveryStatusNames[delivery.status] ||
            "Статус доставки обновляется"}
        </span>
      </div>
      {history && date && (
        <p className="mt-1 text-sm text-gray-500">
          {new Intl.DateTimeFormat("ru-RU", {
            dateStyle: "medium",
            timeStyle: "short",
          }).format(new Date(date))}
        </p>
      )}
      <p className="mt-2">
        {delivery.order.orderGroup?.customerName || "Клиент"}
        {delivery.status === "ASSIGNED" && !history ? (
          <span className="ml-2 text-sm text-gray-500">Телефон откроется после принятия доставки</span>
        ) : !history && canContactCustomer && delivery.order.orderGroup?.phone ? (
          <> · <a className="text-orange-700 underline" href={`tel:${delivery.order.orderGroup.phone}`}>{delivery.order.orderGroup.phone}</a></>
        ) : !history && canContactCustomer ? " · Телефон не указан" : null}
      </p>
      <p>{address}</p>
      <ul className="my-3 text-sm text-gray-600">
        {delivery.order.items.map((item) => (
          <li key={item.id}>
            {item.itemName} ({item.variantName}) × {item.quantity}
          </li>
        ))}
      </ul>
      {route && (
        <OrderTrackingMap
          courier={route.courier}
          restaurant={route.restaurant}
          destination={route.destination}
          courierName="Вы"
          courierTransport={route.transport}
          destinationLabel="Клиент"
          pickedUp={delivery.status === "PICKED_UP"}
        />
      )}
      <DeliveryChat deliveryId={delivery.id} readOnly={history} />
      {!history && run && (
        <div className="flex flex-wrap gap-2">
          {delivery.status === "ASSIGNED" && (
            <>
              <ActionButton
                busy={busy}
                onClick={() =>
                  void run(() =>
                    courierApi.updateDeliveryStatus(delivery.id, "ACCEPTED"),
                  )
                }
              >
                Принять доставку
              </ActionButton>
              <ActionButton
                busy={busy}
                subtle
                onClick={() =>
                  void run(() => courierApi.declineDelivery(delivery.id))
                }
              >
                Отказаться
              </ActionButton>
            </>
          )}
          {delivery.status === "ACCEPTED" && (
            <ActionButton
              busy={busy}
              onClick={() =>
                void run(() =>
                  courierApi.updateDeliveryStatus(delivery.id, "PICKED_UP"),
                )
              }
            >
              Забрал заказ
            </ActionButton>
          )}
          {delivery.status === "PICKED_UP" && (
            <ActionButton
              busy={busy}
              onClick={() =>
                void run(() =>
                  courierApi.updateDeliveryStatus(delivery.id, "DELIVERED"),
                )
              }
            >
              Доставил клиенту
            </ActionButton>
          )}
        </div>
      )}
    </article>
  );
}
function ActionButton({
  children,
  onClick,
  busy,
  subtle = false,
}: {
  children: ReactNode;
  onClick: () => void;
  busy: boolean;
  subtle?: boolean;
}) {
  return (
    <button
      disabled={busy}
      onClick={onClick}
      className={`rounded-lg px-4 py-2 font-semibold disabled:opacity-50 ${subtle ? "border border-orange-300 text-orange-700" : "bg-orange-500 text-white hover:bg-orange-600"}`}
    >
      {children}
    </button>
  );
}
function Gate({ title }: { title: string }) {
  return (
    <main className="mx-auto max-w-xl p-8 text-center">
      <h1 className="mb-4 text-2xl font-bold">{title}</h1>
      <p className="mb-5 text-gray-600">
        Доступ выдаёт администратор после входа в обычный аккаунт.
      </p>
      <Link
        className="rounded-lg bg-orange-500 px-5 py-3 text-white"
        href="/authorization/login?next=/"
      >
        Войти
      </Link>
    </main>
  );
}
