import Image from 'next/image'
import Close from '@/shared/assets/icons/Close.svg'

type Props = {
    className?:string
    onClick?: () => void
}


export default function CloseIcon({className,onClick}: Props) {
	return (
		<Image
			className={`bg-policyBackground p-1 rounded w-5 h-5 ${className ?? ''}`}
			src={Close}
			alt='Close'
            onClick={onClick}
		/>
	)
}
