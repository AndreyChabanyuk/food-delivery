"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import OrderHistory from "@/features/orders/components/OrderHistory";
import LoginForm from "./LoginForm";
import RegistrationForm from "./RegistrationForm";
import { useCurrentUser } from "@/features/auth/api/useCurrentUser";
import { useLogout } from "@/features/auth/api/useLogout";
import ForgotPasswordForm from "./ForgotPasswordForm";
import ResetPasswordForm from "./ResetPasswordForm";
import ProfileAvatarSettings from "./ProfileAvatarSettings";

function safeReturnPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

type CabinetSection = "orders" | "settings";

export default function AuthorizationOverlay() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const returnTo = safeReturnPath(searchParams.get("next"));
  const isRegistration = pathname.endsWith("/register");
  const isLogin = pathname.endsWith("/login");
  const isForgotPassword = pathname.endsWith("/forgot-password");
  const isResetPassword = pathname.endsWith("/reset-password");
  const isPasswordRecovery = isForgotPassword || isResetPassword;
  const dialogRef = useRef<HTMLElement>(null);
  const [cabinetSection, setCabinetSection] =
    useState<CabinetSection>("orders");
  const { data: user, isPending, isError } = useCurrentUser();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const close = useCallback(() => router.replace(returnTo), [router, returnTo]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = dialogRef.current;
    const focusable = () =>
      dialog?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
    focusable()?.[0]?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items?.length) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [close, isPending, user]);

  return (
    <div
      className="fixed inset-0 z-[1000000] flex items-center justify-center bg-black/65 p-3 backdrop-blur-[2px] sm:p-8"
      role="presentation"
    >
      <section
        ref={dialogRef}
        aria-label={
          isRegistration
            ? "Регистрация"
            : isPasswordRecovery
              ? "Восстановление пароля"
              : "Личный кабинет"
        }
        aria-modal="true"
        className="relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:max-h-[calc(100dvh-4rem)] sm:p-8"
        role="dialog"
      >
        <button
          type="button"
          onClick={close}
          aria-label="Закрыть окно"
          className="absolute right-4 top-4 z-10 flex size-10 items-center justify-center rounded-full bg-gray-100 text-3xl leading-none text-gray-700 transition hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
        >
          ×
        </button>

        {isPasswordRecovery ? (
          isForgotPassword ? (
            <ForgotPasswordForm />
          ) : (
            <ResetPasswordForm token={searchParams.get("token") ?? ""} />
          )
        ) : isPending ? (
          <p className="py-12 text-center text-sm text-gray-600">
            Проверяем авторизацию…
          </p>
        ) : isError ? (
          <div className="pt-8">
            <p className="mb-5 text-center text-sm text-red-600">
              Не удалось проверить авторизацию. Попробуйте обновить страницу.
            </p>
            {isRegistration ? <RegistrationForm /> : <LoginForm />}
          </div>
        ) : user ? (
          <div className="flex min-h-[27rem] flex-1 flex-col pt-8">
            <header className="flex items-center gap-4 border-b border-gray-100 pb-6 pr-10">
              <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-orange-50 text-lg font-bold text-secondary">
                {user.avatarUrl ? (
                  <Image
                    src={user.avatarUrl}
                    alt="Фото профиля"
                    width={56}
                    height={56}
                    unoptimized
                    className="size-full object-cover"
                  />
                ) : (
                  (user.name || user.email).slice(0, 1).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-secondary">
                  Личный кабинет
                </p>
                <h1 className="mt-1 truncate text-xl font-semibold text-secondBackground sm:text-2xl">
                  {user.name || "Мой профиль"}
                </h1>
                <p className="mt-1 truncate text-sm text-gray-500">
                  {user.email}
                </p>
              </div>
            </header>

            {(user.role === "ADMIN" || user.restaurantStaff.length > 0 || user.courierId) && (
              <nav aria-label="Рабочие кабинеты" className="flex flex-wrap gap-x-4 gap-y-2 border-b border-gray-100 py-4 text-sm font-medium text-secondary">
                {user.role === "ADMIN" && <Link href="/admin">Панель администратора</Link>}
                {user.restaurantStaff.some((staff) => staff.role === 'MANAGER') && <Link href="/restaurant">Кабинет ресторана</Link>}
                {user.restaurantStaff.some((staff) => staff.role === 'KITCHEN') && <Link href="/kitchen">Кабинет кухни</Link>}
                {user.courierId && <Link href="/courier">Кабинет курьера</Link>}
              </nav>
            )}

            <div className="flex-1 py-6" aria-live="polite">
              {cabinetSection === "orders" ? (
                <OrderHistory />
              ) : (
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
                  <div className="border-b border-gray-100 px-4 py-4 sm:px-5">
                    <h2 className="font-semibold text-secondBackground">
                      Настройки профиля
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Контактные данные аккаунта
                    </p>
                  </div>
                  <ProfileAvatarSettings user={user} />
                  <dl className="divide-y divide-gray-100 px-4 sm:px-5">
                    <div className="grid gap-1 py-4 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-4">
                      <dt className="text-sm text-gray-500">Имя</dt>
                      <dd className="break-words text-sm font-medium text-secondBackground">
                        {user.name || "Не указано"}
                      </dd>
                    </div>
                    <div className="grid gap-1 py-4 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-4">
                      <dt className="text-sm text-gray-500">Email</dt>
                      <dd className="break-all text-sm font-medium text-secondBackground">
                        {user.email}
                      </dd>
                    </div>
                    <div className="grid gap-1 py-4 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-4">
                      <dt className="text-sm text-gray-500">Телефон</dt>
                      <dd className="break-words text-sm font-medium text-secondBackground">
                        {user.phone || "Не указан"}
                      </dd>
                    </div>
                  </dl>
                </section>
              )}
            </div>

            <nav
              aria-label="Разделы личного кабинета"
              className="sticky bottom-0 -mx-5 mt-auto grid grid-cols-3 border-t border-gray-100 bg-white px-2 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:-mx-8 sm:px-5"
            >
              <button
                type="button"
                aria-current={cabinetSection === "orders" ? "page" : undefined}
                onClick={() => setCabinetSection("orders")}
                className={`flex min-w-0 flex-col items-center gap-1.5 rounded-xl px-1 py-2 text-center text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary sm:flex-row sm:justify-center sm:gap-2 sm:text-sm ${cabinetSection === "orders" ? "bg-orange-50 text-secondary" : "text-gray-500 hover:bg-gray-50 hover:text-secondBackground"}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="size-5 shrink-0"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <path
                    d="M4 7.5h16v12H4zM7 7.5V5h10v2.5M8 12h8M8 15.5h5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="truncate">Заказы</span>
              </button>
              <button
                type="button"
                aria-current={
                  cabinetSection === "settings" ? "page" : undefined
                }
                onClick={() => setCabinetSection("settings")}
                className={`flex min-w-0 flex-col items-center gap-1.5 rounded-xl px-1 py-2 text-center text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary sm:flex-row sm:justify-center sm:gap-2 sm:text-sm ${cabinetSection === "settings" ? "bg-orange-50 text-secondary" : "text-gray-500 hover:bg-gray-50 hover:text-secondBackground"}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="size-5 shrink-0"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path
                    d="m19.4 15 .1.1a1.8 1.8 0 0 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 0 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 0 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3h-.2a1.8 1.8 0 0 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 0 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 0 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 0 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 0 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="truncate">Настройки</span>
              </button>
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={() => logout(undefined, { onSuccess: close })}
                className="flex min-w-0 flex-col items-center gap-1.5 rounded-xl px-1 py-2 text-center text-xs font-medium text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary disabled:opacity-50 sm:flex-row sm:justify-center sm:gap-2 sm:text-sm"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="size-5 shrink-0"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <path
                    d="M10 17l5-5-5-5M15 12H3m9-8h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="truncate">
                  {isLoggingOut ? "Выходим…" : "Выйти"}
                </span>
              </button>
            </nav>
          </div>
        ) : isRegistration ? (
          <RegistrationForm />
        ) : (
          <LoginForm />
        )}
      </section>
    </div>
  );
}
