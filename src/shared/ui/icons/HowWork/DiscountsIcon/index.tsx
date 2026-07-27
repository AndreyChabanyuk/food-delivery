import Image from 'next/image'
import Discount from '@/shared/assets/icons/Discounts/index.png'

type Props = {
	className: string
}

export default function DiscountsIcon({ className }: Props) {
	return <Image className={className} src={Discount} alt='Скидка' />
}
