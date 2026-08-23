import Image from 'next/image'
import TrackOrder from '@/shared/assets/icons/TrackOrder/index.png'

type Props = {
    className: string
}

export default function TrackOrderIcons({className}: Props) {
	return <Image className={className} src={TrackOrder} alt='Line' />
}
