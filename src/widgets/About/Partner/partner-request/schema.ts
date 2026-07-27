import {z} from 'zod'

export const partnerSchema = z.object({
    restaurant: z.string().min(3),
    owner: z.string().min(2),
    phone: z.string(),
    email: z.email(),
    city: z.string(),
    description: z.string().optional(),
    agreement: z.boolean().refine(v => v)
})