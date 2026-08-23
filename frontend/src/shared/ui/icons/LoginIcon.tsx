import Image from 'next/image'
import Login from '@/shared/assets/icons/Login.svg'

export default function LoginIcon() {
	return <Image  src={Login} alt='Авторизация' width={31} height={27} />
}
