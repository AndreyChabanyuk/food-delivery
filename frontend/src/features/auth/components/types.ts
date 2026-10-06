import { z } from 'zod'
import { loginSchema, registrationSchema } from './schema'

export type LoginFormData = z.infer<typeof loginSchema>
export type RegistrationFormData = z.infer<typeof registrationSchema>
