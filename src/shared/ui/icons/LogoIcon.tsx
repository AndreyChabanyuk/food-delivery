import Image from 'next/image'
import Logo from '@/shared/assets/icons/Logo.svg'


export default function LogoIcon() {
	return <Image src={Logo} alt="location" width={215} height={53}  />
}
