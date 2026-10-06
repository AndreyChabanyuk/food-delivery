import { z } from 'zod'

const passwordSchema = z
  .string()
  .min(6, 'Пароль должен содержать минимум 6 символов')
  .regex(/[A-ZА-ЯЁ]/, 'Добавьте хотя бы одну заглавную букву')
  .regex(/\d/, 'Добавьте хотя бы одну цифру')
  .regex(/[^\p{L}\p{N}\s]/u, 'Добавьте хотя бы один специальный символ, например !, . или ?')

export const loginSchema = z.object({
  email: z.string().email('Введите корректный email'),
  password: z.string().min(1, 'Введите пароль'),
})

export const registrationSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Введите ФИО'),
    email: z.string().email('Введите корректный email'),
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Подтвердите пароль'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Пароли не совпадают',
  })
