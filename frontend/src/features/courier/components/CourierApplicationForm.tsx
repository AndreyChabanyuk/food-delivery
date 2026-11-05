'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useCurrentUser } from '@/features/auth/api/useCurrentUser';
import { getRussianPhoneDigits, isRussianPhone } from '@/shared/validation/phone';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import PhoneInput from '@/shared/ui/PhoneInput';
import { courierApi } from '@/features/operations/api';
import type { CourierApplicationStatus, CourierTransport } from '@/features/operations/api';

const applicationSchema = z.object({
  fullName: z.string().trim().min(2, 'Укажите ФИО').max(120),
  phone: z.string().trim().refine(isRussianPhone, 'Введите корректный российский номер телефона'),
  city: z.string().trim().min(2, 'Укажите город').max(100),
  transport: z.enum(['FOOT', 'BICYCLE', 'SCOOTER', 'CAR']),
  experience: z.string().max(100),
  comment: z.string().max(1000),
});

type FormValues = z.infer<typeof applicationSchema>;

const initialValues: FormValues = {
  fullName: '',
  phone: '',
  city: '',
  transport: 'FOOT',
  experience: '',
  comment: '',
};

const transportLabels: Record<CourierTransport, string> = {
  FOOT: 'Пешком',
  BICYCLE: 'Велосипед',
  SCOOTER: 'Самокат',
  CAR: 'Автомобиль',
};

export function CourierApplicationForm() {
  const { data: user, isPending: userPending } = useCurrentUser();
  const [applicationStatus, setApplicationStatus] = useState<CourierApplicationStatus | null>(null);
  const [loadingApplication, setLoadingApplication] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(applicationSchema),
    mode: 'onChange',
    defaultValues: initialValues,
  });

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setLoadingApplication(true);
    courierApi.getApplication()
      .then((result) => {
        if (cancelled) return;
        setApplicationStatus(result);
        const application = result.application;
        reset({
          fullName: application?.fullName ?? user.name ?? '',
          phone: getRussianPhoneDigits(application?.phone ?? user.phone),
          city: application?.city ?? '',
          transport: application?.transport ?? 'FOOT',
          experience: application?.experience ?? '',
          comment: application?.comment ?? '',
        });
      })
      .catch((requestError: unknown) => {
        if (!cancelled) setError(requestError instanceof Error ? requestError.message : 'Не удалось загрузить заявку');
      })
      .finally(() => { if (!cancelled) setLoadingApplication(false); });
    return () => { cancelled = true; };
  }, [user, reset]);

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    setError('');
    setSuccess(false);
    try {
      const application = await courierApi.submitApplication({
        ...values,
        experience: values.experience || null,
        comment: values.comment || null,
      });
      setApplicationStatus({ application, isCourier: false });
      setSuccess(true);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Не удалось отправить заявку');
    } finally {
      setSubmitting(false);
    }
  };

  if (userPending) return <main className="mx-auto max-w-3xl p-8">Загружаем аккаунт…</main>;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-8">
      <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-secondary">Работа с нами</p>
        <h1 className="mt-2 text-3xl font-bold text-secondBackground sm:text-4xl">Стать курьером</h1>
        <p className="mt-3 text-gray-600">Оставьте контакты и расскажите, на чём планируете доставлять заказы. Администратор рассмотрит заявку и свяжется с вами.</p>

        {!user ? (
          <div className="mt-8 rounded-2xl bg-orange-50 p-5">
            <p className="font-medium">Чтобы подать заявку, сначала создайте аккаунт или войдите в существующий.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link className="rounded-xl bg-secondary px-5 py-3 font-semibold text-white" href="/authorization/register?next=%2Fcourier%2Fapply">Зарегистрироваться</Link>
              <Link className="rounded-xl border border-orange-300 px-5 py-3 font-semibold text-orange-800" href="/authorization/login?next=%2Fcourier%2Fapply">Войти</Link>
            </div>
          </div>
        ) : loadingApplication ? (
          <p className="mt-8 text-gray-600">Загружаем данные заявки…</p>
        ) : applicationStatus?.isCourier ? (
          <div role="status" className="mt-8 rounded-2xl bg-green-50 p-5 text-green-900">
            <h2 className="font-semibold">Ваш аккаунт курьера уже активен</h2>
            <Link className="mt-3 inline-block font-semibold underline" href="/courier">Перейти в кабинет курьера</Link>
          </div>
        ) : applicationStatus?.application?.status === 'PENDING' && !success ? (
          <div role="status" className="mt-8 rounded-2xl bg-orange-50 p-5 text-orange-950">
            <h2 className="font-semibold">Заявка уже отправлена</h2>
            <p className="mt-2">Мы рассмотрим её и свяжемся с вами по указанному телефону.</p>
          </div>
        ) : (
          <form className="mt-8 flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
            {applicationStatus?.application?.status === 'REJECTED' && <p className="rounded-xl bg-amber-50 p-4 text-amber-900">Предыдущую заявку отклонили. Проверьте данные и отправьте её повторно.</p>}
            <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
              ФИО
              <Input {...register('fullName')} autoComplete="name" placeholder="Иван Иванов" className="h-12 rounded-xl border px-4 text-base font-normal" error={errors.fullName?.message} />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
              Телефон для связи
              <Controller control={control} name="phone" render={({ field }) => <PhoneInput name={field.name} value={field.value} onChange={field.onChange} onBlur={field.onBlur} error={errors.phone?.message} autoComplete="tel" required placeholder="+7 (999) 123-45-67" className="h-12 rounded-xl border px-4 text-base font-normal" />} />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
              Город
              <Input {...register('city')} placeholder="Например, Санкт-Петербург" className="h-12 rounded-xl border px-4 text-base font-normal" error={errors.city?.message} />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
              На чём будете доставлять?
              <select {...register('transport')} className="h-12 rounded-xl border border-gray-300 bg-white px-4 text-base font-normal">
                {Object.entries(transportLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
              Опыт доставки
              <select {...register('experience')} className="h-12 rounded-xl border border-gray-300 bg-white px-4 text-base font-normal">
                <option value="">Не имеет значения</option>
                <option value="Нет опыта">Нет опыта</option>
                <option value="До года">До года</option>
                <option value="1–3 года">1–3 года</option>
                <option value="Более 3 лет">Более 3 лет</option>
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-secondBackground">
              Комментарий
              <textarea {...register('comment')} rows={4} maxLength={1000} placeholder="Удобное время для связи и дополнительная информация" className="rounded-xl border border-gray-300 px-4 py-3 text-base font-normal" />
              {errors.comment?.message && <span className="text-sm text-red-600">{errors.comment.message}</span>}
            </label>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            {success && <p role="status" className="rounded-xl bg-green-50 p-4 text-green-800">Заявка отправлена. Мы свяжемся с вами по телефону после рассмотрения.</p>}
            <Button type="submit" disabled={submitting} className="rounded-xl bg-secondary px-5 py-3 font-semibold text-white disabled:opacity-60">
              {submitting ? 'Отправляем…' : success ? 'Отправить повторно' : 'Отправить заявку'}
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}
