import {z} from 'zod';

export type CreateOrderDto = z.infer<typeof createOrderSchema>

export const createOrderSchema = z.object({
    idempotencyKey: z.string().optional(),
    items: z.array(
        z.object({
            variantId: z.string(),
            quantity: z.number().positive(),
            modifierIds: z.array(z.string()).optional()
        })
    )
})
