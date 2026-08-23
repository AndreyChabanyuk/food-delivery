import Image from 'next/image'
import NumberOne from '@/shared/assets/icons/NumberOne.svg'

type Props = {
	className?: string
}

export default function NumberTwoIcon({ className }: Props) {
	return (
		<Image
			src={NumberOne}
			className={className}
			alt='location'
			width={24}
			height={102}
		/>
	)
}
