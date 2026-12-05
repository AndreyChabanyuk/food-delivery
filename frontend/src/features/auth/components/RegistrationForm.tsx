"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import Button from "@/shared/ui/Button";
import Input from "@/shared/ui/Input";
import PasswordInput from "@/shared/ui/PasswordInput";
import PhoneInput from "@/shared/ui/PhoneInput";
import { useRegister } from "@/features/auth/api/useRegister";
import { useVerifyRegistration } from "@/features/auth/api/useVerifyRegistration";
import { registrationSchema } from "./schema";
import type { RegistrationFormData } from "./types";

const inputClassName = "h-12 rounded-xl border border-gray-300 px-4 text-base font-normal outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20";

export default function RegistrationForm() {
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("next");
  const loginHref = returnTo
    ? `/authorization/login?next=${encodeURIComponent(returnTo)}`
    : "/authorization/login";
  const { mutate: registerUser, isPending: isRegistering } = useRegister();
  const { mutate: verifyCode, isPending: isVerifying } = useVerifyRegistration();
  const [pendingEmail, setPendingEmail] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [requestError, setRequestError] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationError, setVerificationError] = useState("");
  const [isVerified, setIsVerified] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    mode: "onChange",
    defaultValues: { fullName: "", email: "", phone: "", password: "", confirmPassword: "" },
  });

  const password = useWatch({ control, name: "password" }) ?? "";
  const checks = [password.length >= 6, /[A-ZА-ЯЁ]/.test(password), /\d/.test(password), /[^\p{L}\p{N}\s]/u.test(password)];
  const score = checks.filter(Boolean).length;
  const level = score === 4 ? 3 : score >= 3 ? 2 : 1;
  const strengthLabel = level === 3 ? "Хороший пароль" : level === 2 ? "Средний пароль" : "Лёгкий пароль";
  const strengthText = level === 3 ? "text-green-600" : level === 2 ? "text-yellow-600" : "text-red-600";

  const onSubmit = ({ fullName, email, phone, password: submittedPassword }: RegistrationFormData) => {
    setRequestError("");
    registerUser({ fullName, email, phone, password: submittedPassword }, {
      onSuccess: (result) => {
        setPendingEmail(email.trim().toLowerCase());
        setSuccessMessage(result.message);
      },
      onError: (error) => setRequestError(error.message || "Не удалось зарегистрироваться. Попробуйте ещё раз."),
    });
  };

  const onVerify = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setVerificationError("");
    verifyCode({ email: pendingEmail, code: verificationCode }, {
      onSuccess: () => setIsVerified(true),
      onError: (error) => setVerificationError(error.message || "Не удалось подтвердить код. Запросите новый."),
    });
  };

  const onResendCode = () => {
    const { fullName, email, phone, password: submittedPassword } = getValues();
    setVerificationError("");
    registerUser({ fullName, email, phone, password: submittedPassword }, {
      onSuccess: (result) => {
        setPendingEmail(email.trim().toLowerCase());
        setVerificationCode("");
        setSuccessMessage(result.message);
      },
      onError: (error) => setVerificationError(error.message || "Не удалось отправить новый код."),
    });
  };

  return (
    <section className="w-full ">
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-secondary">Личный кабинет</p>
        <h1 className="text-3xl font-semibold text-secondBackground sm:text-4xl">Регистрация</h1>
        <p className="mt-3 text-sm leading-6 text-gray-600">Создайте аккаунт и подтвердите email кодом из письма.</p>
      </div>

      {isVerified ? (
        <div role="status" className="rounded-xl bg-green-50 p-4 text-sm leading-6 text-green-800">
          Почта подтверждена, аккаунт создан.{' '}
          <Link className="font-semibold text-secondary hover:underline" href={loginHref}>Войти</Link>
        </div>
      ) : successMessage ? (
        <div className="flex flex-col gap-4">
          <p role="status" className="rounded-xl bg-green-50 p-4 text-sm leading-6 text-green-800">{successMessage}</p>
          <form className="flex flex-col gap-4" onSubmit={onVerify}>
            <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
              Код из письма
              <Input
                autoComplete="one-time-code"
                inputMode="numeric"
                maxLength={6}
                onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="Введите 6 цифр"
                value={verificationCode}
                className={inputClassName}
              />
            </label>
            {verificationError && <p role="alert" className="text-sm text-red-600">{verificationError}</p>}
            <Button type="submit" disabled={isVerifying || verificationCode.length !== 6} className="min-h-12 rounded-xl bg-secondary px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">
              {isVerifying ? "Проверяем код…" : "Подтвердить email"}
            </Button>
          </form>
          <Button
            type="button"
            variant="secondary"
            onClick={onResendCode}
            disabled={isRegistering}
            className="w-full rounded-xl px-5 py-3"
          >
            {isRegistering ? "Отправляем код…" : "Запросить новый код"}
          </Button>
        </div>
      ) : (
        <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
          <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
            ФИО
            <Input {...register("fullName")} autoComplete="name" placeholder="Введите ФИО" className={inputClassName} error={errors.fullName?.message} />
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
            Email
            <Input {...register("email")} type="email" autoComplete="email" placeholder="Введите email" className={inputClassName} error={errors.email?.message} />
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
            Телефон
            <Controller
              control={control}
              name="phone"
              render={({ field }) => (
                <PhoneInput
                  name={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  error={errors.phone?.message}
                  autoComplete="tel"
                  required
                  placeholder="+7 (999) 123-45-67"
                  className={inputClassName}
                />
              )}
            />
            <span className="text-xs font-normal text-gray-500">Номер понадобится для входа и связи по заказу.</span>
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
            Пароль
            <PasswordInput {...register("password")} autoComplete="new-password" placeholder="Создайте пароль" className={`${inputClassName} w-full`} error={errors.password?.message} />
            {password.length > 0 && (
              <div aria-live="polite" className="mt-1">
                <div className="flex gap-2" aria-label={`Надёжность пароля: ${strengthLabel}`}>
                  {[0, 1, 2].map((part) => (
                    <span key={part} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ease-in-out ${part < level ? (level === 3 ? "bg-green-500" : level === 2 ? "bg-yellow-400" : "bg-red-500") : "bg-gray-200"}`} />
                  ))}
                </div>
                <p className={`mt-1 text-xs ${strengthText}`}>{strengthLabel}</p>
              </div>
            )}
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
            Подтвердите пароль
            <PasswordInput {...register("confirmPassword")} autoComplete="new-password" placeholder="Повторите пароль" className={`${inputClassName} w-full`} error={errors.confirmPassword?.message} />
          </label>

          {requestError && <p role="alert" className="text-sm text-red-600">{requestError}</p>}
          <Button type="submit" disabled={isRegistering} className="mt-2 min-h-12 rounded-xl bg-secondary px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">
            {isRegistering ? "Отправляем код…" : "Зарегистрироваться"}
          </Button>
        </form>
      )}

      {!isVerified && (
        <p className="mt-7 text-center text-sm text-gray-600">
          Уже есть аккаунт?{" "}
        <Link className="font-semibold text-secondary hover:underline" href={loginHref}>Войти</Link>
        </p>
      )}
    </section>
  );
}
