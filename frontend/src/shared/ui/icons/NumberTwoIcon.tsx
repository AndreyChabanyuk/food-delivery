import Image from 'next/image'
import NumberTwo from '@/shared/assets/icons/NumberTwo.svg'

type Props = {
	className?: string
}

export default function NumberTwoIcon({className}: Props) {
	return (
		<Image
			src={NumberTwo}
			className={className}
			alt='location'
			width={36}
			height={102}
		/>
	)
}
