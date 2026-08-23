'use client'
import MasterCard from '@/shared/assets/icons/PaymentMethods/MasterCard.svg'
import Image from 'next/image'

type Props = {
	className?: string
}

export function MasterCardIcon({className} :Props) {
	return <Image className={className} src={MasterCard} alt='Мастер кард карточка' />
}
