"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Button from "@/shared/ui/Button";
import Input from "@/shared/ui/Input";
import PasswordInput from "@/shared/ui/PasswordInput";
import { loginSchema } from "./schema";
import type { LoginFormData } from "./types";
import { useLogin } from "@/features/auth/api/useLogin";

export default function LoginForm() {
  const { mutate: login, isPending } = useLogin();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("next");
  const registrationHref = returnTo
    ? `/authorization/register?next=${encodeURIComponent(returnTo)}`
    : "/authorization/register";
  const safeReturnTo = returnTo?.startsWith("/") && !returnTo.startsWith("//")
    ? returnTo
    : "/profile";
  const [loginError, setLoginError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: { identifier: "", password: "" },
  });

  const onSubmit = (data: LoginFormData) => {
    setLoginError("");
    login(data, {
      onSuccess: () => {
        router.replace(safeReturnTo);
      },
      onError: () => setLoginError("Не удалось войти. Проверьте email или телефон и пароль."),
    });
  };

  return (
    <section className="w-full ">
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-secondary">Личный кабинет</p>
        <h1 className="font-semibold text-secondBackground sm:text-3xl">С возвращением!</h1>
        <p className="mt-3 text-sm leading-6 text-gray-600">Войдите, чтобы просматривать заказы и управлять профилем.</p>
      </div>

      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
        <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
          Email или телефон
          <Input {...register("identifier")} type="text" autoComplete="username" placeholder="Email или +7 (999) 123-45-67" className="h-12 rounded-xl border border-gray-300 px-4 text-base font-normal outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20" error={errors.identifier?.message} />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
          Пароль
          <PasswordInput {...register("password")} autoComplete="current-password" placeholder="Введите пароль" className="h-12 w-full rounded-xl border border-gray-300 px-4 text-base font-normal outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20" error={errors.password?.message} />
        </label>

        <div className="-mt-2 text-right">
          <Link href="/authorization/forgot-password" className="text-sm font-medium text-secondary hover:underline">Забыли пароль?</Link>
        </div>

        {loginError && <p role="alert" className="text-sm text-red-600">{loginError}</p>}
        <Button type="submit" disabled={isPending} className="mt-2 min-h-12 rounded-xl bg-secondary px-5 py-3 font-semibold text-white transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary">
          {isPending ? "Входим…" : "Войти"}
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-gray-600">
        Ещё не с нами?{" "}
        <Link className="font-semibold text-secondary hover:underline" href={registrationHref}>Зарегистрируйтесь</Link>
      </p>
    </section>
  );
}
