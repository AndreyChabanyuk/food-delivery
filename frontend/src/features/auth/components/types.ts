import { z } from 'zod'
import { loginSchema, registrationSchema, requestPasswordResetSchema, resetPasswordSchema } from './schema'

export type LoginFormData = z.infer<typeof loginSchema>
export type RegistrationFormData = z.infer<typeof registrationSchema>
export type RequestPasswordResetFormData = z.infer<typeof requestPasswordResetSchema>
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>
