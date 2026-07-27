"use client"
import Visa from '@/shared/assets/icons/PaymentMethods/Visa.svg'
import Image from 'next/image';

type Props = {
  className?: string
}


export function VisaIcon({ className }: Props) {
	return <Image className={className} src={Visa} alt='Виза карточка' />
}