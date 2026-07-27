"use client"

import Input from '@/shared/ui/Input'
import { PartnerFormData } from './types'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { partnerSchema } from './schema'
import Button from '@/shared/ui/Button'

export function PartnerForm() {
    const {register,handleSubmit, formState: {errors}} = useForm<PartnerFormData>({
        resolver: zodResolver(partnerSchema)
    })

    const onSubmit = () => {
        console.log('work')
    }

  return (
		<form onSubmit={handleSubmit(onSubmit)}>
			<Input {...register("email")}/>
			<Input />
			<Input />
			<Input />
            <Textarea />
            <Button type="submit">Отправить заявку</Button>
		</form>
	)
}