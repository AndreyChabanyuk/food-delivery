import z from 'zod'
import { partnerSchema } from './schema'

export type PartnerFormData = z.infer<typeof partnerSchema>

export type CreatePartnerDto = Omit<PartnerFormData, 'agreement'>