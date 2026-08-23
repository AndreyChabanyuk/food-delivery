'use client'
import Mir from '@/shared/assets/icons/PaymentMethods/Mir.svg'
import Image from 'next/image'

type Props = {
	className?: string
}

export function MirIcon({className}: Props) {
	return <Image className={className} src={Mir}  alt='Мир карта' />
}
