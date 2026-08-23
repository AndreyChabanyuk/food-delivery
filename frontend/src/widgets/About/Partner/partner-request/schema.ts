import {z} from 'zod'

export const partnerSchema = z.object({
    restaurant: z.string().min(3, "Название ресторана должно содержать минимум 3 символа"),
    owner: z.string().min(2, "Имя владельца должно содержать не менее 2 символов").regex(/^[A-Za-zА-Яа-яЁё\s]+$/, "Имя владельца должно содержать только буквы"),
    phone: z.string().regex(/^\d{10}$/, "Введите полный номер телефона"),
    email: z.string().email("Введите корректный email"),
    description: z.string().optional(),
    agreement: z.boolean().refine(v => v, {message: 'Необходимо согласиться с условиями обработки персональных данных'})
})