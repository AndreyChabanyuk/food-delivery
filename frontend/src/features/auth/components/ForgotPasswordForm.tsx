"use client";

import Link from "next/link";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Button from "@/shared/ui/Button";
import Input from "@/shared/ui/Input";
import { useRequestPasswordReset } from "@/features/auth/api/useRequestPasswordReset";
import { requestPasswordResetSchema } from "./schema";
import type { RequestPasswordResetFormData } from "./types";

export default function ForgotPasswordForm() {
  const { mutate: requestReset, isPending } = useRequestPasswordReset();
  const [sent, setSent] = useState(false);
  const [requestError, setRequestError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RequestPasswordResetFormData>({
    resolver: zodResolver(requestPasswordResetSchema),
    mode: "onChange",
    defaultValues: { email: "" },
  });

  const onSubmit = (data: RequestPasswordResetFormData) => {
    setRequestError("");
    requestReset(data, {
      onSuccess: () => setSent(true),
      onError: (error) => setRequestError(error.message || "Не удалось отправить письмо. Попробуйте позже."),
    });
  };

  return (
    <section className="w-full">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-secondary">Восстановление доступа</p>
      <h1 className="text-3xl font-semibold text-secondBackground sm:text-4xl">Забыли пароль?</h1>
      {sent ? (
        <div role="status" className="mt-6 rounded-2xl bg-green-50 p-5 text-sm leading-6 text-green-800">
          Если аккаунт с такой почтой существует, мы отправили на неё ссылку для смены пароля. Проверьте входящие и папку «Спам».
        </div>
      ) : (
        <>
          <p className="mt-3 text-sm leading-6 text-gray-600">Укажите email, который использовали при регистрации. Мы отправим ссылку для создания нового пароля.</p>
          <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
            <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
              Email
              <Input {...register("email")} type="email" autoComplete="email" placeholder="Введите email" className="h-12 rounded-xl border border-gray-300 px-4 text-base font-normal outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20" error={errors.email?.message} />
            </label>
            {requestError && <p role="alert" className="text-sm text-red-600">{requestError}</p>}
            <Button type="submit" disabled={isPending} className="min-h-12 rounded-xl bg-secondary px-5 py-3 font-semibold text-white disabled:opacity-60">
              {isPending ? "Отправляем…" : "Отправить ссылку"}
            </Button>
          </form>
        </>
      )}
      <p className="mt-7 text-center text-sm text-gray-600">
        <Link href="/authorization/login" className="font-semibold text-secondary hover:underline">Вернуться ко входу</Link>
      </p>
    </section>
  );
}
