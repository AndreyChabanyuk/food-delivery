"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Button from "@/shared/ui/Button";
import LoginForm from "./LoginForm";
import RegistrationForm from "./RegistrationForm";
import { useCurrentUser } from "@/features/auth/api/useCurrentUser";
import { useLogout } from "@/features/auth/api/useLogout";

function safeReturnPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

export default function AuthorizationOverlay() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const returnTo = safeReturnPath(searchParams.get("next"));
  const isRegistration = pathname.endsWith("/register");
  const dialogRef = useRef<HTMLElement>(null);
  const { data: user, isPending, isError } = useCurrentUser();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const close = useCallback(() => router.replace(returnTo), [router, returnTo]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = dialogRef.current;
    const focusable = () => dialog?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    focusable()?.[0]?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        return;
      }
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
      console.log(document.body.style.overflow)
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [close, isPending, user]);

  return (
    <div
      className="fixed inset-0 z-[1000000] flex items-center justify-center bg-black/65 p-4 backdrop-blur-[2px] sm:p-8"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <section
        ref={dialogRef}
        aria-label={isRegistration ? "Регистрация" : "Личный кабинет"}
        aria-modal="true"
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:max-h-[calc(100dvh-4rem)] sm:p-10"
        role="dialog"
      >
        <button
          type="button"
          onClick={close}
          aria-label="Закрыть окно"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-3xl leading-none text-gray-700 transition hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
        >
          ×
        </button>

        {isPending ? (
          <p className="py-12 text-center text-sm text-gray-600">Проверяем сессию…</p>
        ) : isError ? (
          <div className="pt-8">
            <p className="mb-5 text-center text-sm text-red-600">Не удалось проверить сессию. Попробуйте обновить страницу.</p>
            {isRegistration ? <RegistrationForm /> : <LoginForm />}
          </div>
        ) : user ? (
          <div className="pt-8 text-center">
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-secondary">Личный кабинет</p>
            <h1 className="text-3xl font-semibold text-secondBackground">Ваш аккаунт</h1>
            <p className="mt-3 break-words text-gray-600">{user.email}</p>
            <div className="mt-7 flex flex-col gap-3">
              <Button type="button" onClick={close} className="min-h-12 rounded-xl bg-secondary px-5 py-3 font-semibold text-white">Продолжить покупки</Button>
              <Button type="button" variant="secondary" disabled={isLoggingOut} onClick={() => logout()} className="min-h-12 rounded-xl px-5 py-3 font-semibold">
                {isLoggingOut ? "Выходим…" : "Выйти"}
              </Button>
            </div>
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
