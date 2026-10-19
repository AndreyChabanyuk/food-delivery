import { z } from 'zod'

export function isRussianPhone(value: string): boolean {
  if (!/^[+\d\s().-]+$/.test(value)) return false
  const digits = value.replace(/\D/g, '')
  return digits.length === 10 || (digits.length === 11 && /^[78]/.test(digits))
}

export function getRussianPhoneDigits(value: string | null | undefined): string {
  const digits = value?.replace(/\D/g, '') ?? ''
  return digits.length === 11 && /^[78]/.test(digits) ? digits.slice(1) : digits
}

export const russianPhoneSchema = z
  .string()
  .trim()
  .refine(isRussianPhone, 'Введите корректный российский номер телефона')
