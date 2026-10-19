import { z } from 'zod'
import { isRussianPhone, russianPhoneSchema } from '@/shared/validation/phone'

const passwordSchema = z
  .string()
  .min(6, 'Пароль должен содержать минимум 6 символов')
  .regex(/[A-ZА-ЯЁ]/, 'Добавьте хотя бы одну заглавную букву')
  .regex(/\d/, 'Добавьте хотя бы одну цифру')
  .regex(/[^\p{L}\p{N}\s]/u, 'Добавьте хотя бы один специальный символ, например !, . или ?')

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Введите email или телефон').refine((value) => {
    if (value.includes('@')) return z.string().email().safeParse(value).success
    return isRussianPhone(value)
  }, 'Введите корректный email или телефон'),
  password: z.string().min(1, 'Введите пароль'),
})

export const registrationSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Введите ФИО'),
    email: z.string().email('Введите корректный email'),
    phone: russianPhoneSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Подтвердите пароль'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Пароли не совпадают',
  })

export const requestPasswordResetSchema = z.object({
  email: z.string().trim().email('Введите корректный email'),
})

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Повторите новый пароль'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Пароли не совпадают',
  })
