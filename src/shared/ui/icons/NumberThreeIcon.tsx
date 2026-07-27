import Image from 'next/image'
import NumberThree from '@/shared/assets/icons/NumberThree.svg'

type Props = {
	className?: string
}

export default function NumberThreeIcon({ className }: Props) {
	return (
		<Image
			src={NumberThree}
			className={className}
			alt='location'
			width={36}
			height={102}
		/>
	)
}
