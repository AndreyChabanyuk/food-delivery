import Image from 'next/image'
import Logo from '@/shared/assets/icons/Logo.svg'

type Props = {
	width?: number,
	height?: number,
	className?: string
}


export default function LogoIcon({width = 215, height = 53, className}: Props) {
	return <Image src={Logo} className={className} alt="location" width={width} height={height}  />
}
