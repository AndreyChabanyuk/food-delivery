import Image from 'next/image'
import Logo from '@/shared/assets/icons/Logo.svg'
import LogoGrey from '@/shared/assets/icons/LogoGray.svg'

type Props = {
	width?: number,
	height?: number,
	className?: string
	footer?: boolean
}


export default function LogoIcon({width = 215, height = 53, className, footer = false}: Props) {
	return <Image src={footer ? LogoGrey : Logo } className={className} alt="location" width={width} height={height}  />
}
