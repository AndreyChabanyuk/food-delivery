"use client";

import Link from "next/link";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import Button from "@/shared/ui/Button";
import PasswordInput from "@/shared/ui/PasswordInput";
import { useResetPassword } from "@/features/auth/api/useResetPassword";
import { resetPasswordSchema } from "./schema";
import type { ResetPasswordFormData } from "./types";

type ResetPasswordFormProps = { token: string };

export default function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const { mutate: resetPassword, isPending } = useResetPassword();
  const [changed, setChanged] = useState(false);
  const [resetError, setResetError] = useState("");
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onChange",
    defaultValues: { password: "", confirmPassword: "" },
  });
  const password = useWatch({ control, name: "password" }) ?? "";
  const checks = [
    password.length >= 6,
    /[A-ZА-ЯЁ]/.test(password),
    /\d/.test(password),
    /[^\p{L}\p{N}\s]/u.test(password),
  ];
  const score = checks.filter(Boolean).length;
  const level = score === 4 ? 3 : score >= 3 ? 2 : 1;
  const strengthLabel =
    level === 3
      ? "Хороший пароль"
      : level === 2
        ? "Средний пароль"
        : "Лёгкий пароль";
  const strengthText =
    level === 3
      ? "text-green-600"
      : level === 2
        ? "text-yellow-600"
        : "text-red-600";

  const onSubmit = ({ password }: ResetPasswordFormData) => {
    setResetError("");
    resetPassword({ token, password }, {
      onSuccess: () => setChanged(true),
      onError: (error) => setResetError(error.message || "Ссылка недействительна. Запросите восстановление ещё раз."),
    });
  };

  if (!token) {
    return (
      <section className="w-full text-center">
        <h1 className="text-2xl font-semibold text-secondBackground">Ссылка для смены пароля не найдена</h1>
        <Link href="/authorization/forgot-password" className="mt-5 inline-block font-semibold text-secondary hover:underline">Запросить новую ссылку</Link>
      </section>
    );
  }

  return (
    <section className="w-full">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-secondary">Восстановление доступа</p>
      <h1 className="text-3xl font-semibold text-secondBackground sm:text-4xl">Новый пароль</h1>
      {changed ? (
        <div role="status" className="mt-6 rounded-2xl bg-green-50 p-5 text-sm leading-6 text-green-800">
          Ваш пароль успешно изменён.
          <Link href="/authorization/login" className="ml-1 font-semibold text-secondary hover:underline">Перейти ко входу</Link>
        </div>
      ) : (
        <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
          <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
            Введите новый пароль
            <PasswordInput {...register("password")} autoComplete="new-password" placeholder="Новый пароль" className="h-12 w-full rounded-xl border border-gray-300 px-4 text-base font-normal outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20" error={errors.password?.message} />
            {password.length > 0 && (
              <div aria-live="polite" className="mt-1">
                <div
                  className="flex gap-2"
                  aria-label={`Надёжность пароля: ${strengthLabel}`}
                >
                  {[0, 1, 2].map((part) => (
                    <span
                      key={part}
                      className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ease-in-out ${part < level ? (level === 3 ? "bg-green-500" : level === 2 ? "bg-yellow-400" : "bg-red-500") : "bg-gray-200"}`}
                    />
                  ))}
                </div>
                <p className={`mt-1 text-xs ${strengthText}`}>{strengthLabel}</p>
              </div>
            )}
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
            Повторите новый пароль
            <PasswordInput {...register("confirmPassword")} autoComplete="new-password" placeholder="Повторите пароль" className="h-12 w-full rounded-xl border border-gray-300 px-4 text-base font-normal outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20" error={errors.confirmPassword?.message} />
          </label>
          <p className="text-xs leading-5 text-gray-500">Пароль: минимум 6 символов, заглавная буква, цифра и специальный символ.</p>
          {resetError && <p role="alert" className="text-sm text-red-600">{resetError}</p>}
          <Button type="submit" disabled={isPending} className="min-h-12 rounded-xl bg-secondary px-5 py-3 font-semibold text-white disabled:opacity-60">
            {isPending ? "Сохраняем…" : "Сохранить новый пароль"}
          </Button>
        </form>
      )}
    </section>
  );
}
