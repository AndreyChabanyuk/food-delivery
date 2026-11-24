"use client"

import Input from '@/shared/ui/Input'
import type { CreatePartnerDto, PartnerFormData } from './types'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { partnerSchema } from './schema'
import Button from '@/shared/ui/Button'
import { Textarea } from '@/shared/ui/Textarea';
import InputCheckbox from '@/shared/ui/InputCheckbox';
import PhoneInput from '@/shared/ui/PhoneInput';
import { postPartnerFormData } from '@/shared/api/partner';

type PartnerFormProps = {
    onSuccess: () => void
}

export function PartnerForm({onSuccess}: PartnerFormProps) {
    const {register,handleSubmit, control, formState: {errors}} = useForm<PartnerFormData>({
        resolver: zodResolver(partnerSchema),
        mode: 'onChange',

        defaultValues: {
            restaurant: '',
            owner: '',
            phone: '',
            email: '',
            description: '',
            agreement: false
        }
    })

    const onSubmit = async (data: PartnerFormData) => {
        const partnerData: CreatePartnerDto = {
            restaurant: data.restaurant,
            owner: data.owner,
            phone: data.phone,
            email: data.email,
            description: data.description,
        }
        try{
            await postPartnerFormData(partnerData)
            onSuccess()
        }catch(error){
            console.error(error)
        }
        
    }

  return (
    <div>
		<form onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-3'>
			<Input {...register("restaurant")} className="bg-darkerBackground border border-gray-500 rounded-md p-2" 
            placeholder="Название ресторана"
            error={errors.restaurant?.message}
            />
			<Input {...register("owner")} className="bg-darkerBackground border border-gray-500 rounded-md p-2" 
            placeholder="Имя владельца"
            error={errors.owner?.message}
            />
			<Controller name="phone" control={control} render={({field}) => (
                <PhoneInput {...field} 
                    className="bg-inputBackground border border-gray-500 rounded-md p-2" 
                    placeholder="Номер телефона"
                    error={errors.phone?.message}
                />     
            )}
            />
			<Input {...register("email")} 
            className="bg-inputBackground border border-gray-500 rounded-md p-2" placeholder="Email"
            error={errors.email?.message}
            />
            <Textarea {...register("description")} className="bg-inputBackground border rounded-md p-2 resize-none border-gray-500 w-full h-25" placeholder="Расскажите немного о вашей заведении" error={errors.description?.message}/>
            <InputCheckbox  {...register("agreement")} error={errors.agreement?.message}  className="bg-inputBackground border border-gray-500 rounded-md p-2 accent-inputBackground outline-none focus: outline-none appearance-none" label="Я соглашаюсь с условиями обработки персональных данных"/>
           <Button type="submit" className="cursor-pointer">Отправить заявку</Button>
		</form>
    </div>
	)
}
