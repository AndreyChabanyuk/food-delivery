'use client'
import SberPay from '@/shared/assets/icons/PaymentMethods/SberPay.svg'
import Image from 'next/image'

type Props = {
	className?: string
}
export function SberPayIcon({className}: Props) {
	return <Image className={className} src={SberPay} alt='СберПэй оплата' />
}
