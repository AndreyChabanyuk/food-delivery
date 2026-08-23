'use client'
import LogoIcon from '@/shared/ui/icons/LogoIcon'
import AuthButton from '@/features/auth/components/AuthButton'
import { Menu } from '@/shared/ui/Menu'
import { useSearchParams } from 'next/navigation'



export default function Header() {
	const searchParams = useSearchParams()
	const activeSection = searchParams.get("section") || "faq"

	const navLinks = [
		{
			id: 'main',
			href: '/',
			label: 'Главная страница',
		},
		{
			id: 'restaurants',
			href: '/restaurants',
			label: 'Обзор меню',
		},
		{
			id: 'track_order',
			href: '/track_order',
			label: 'Отслеживание заказа',
		},
	]
	return (
		<header className='flex items-center mb-15 px-5'>
			<div className='flex-1'>
				<LogoIcon />
			</div>
			<Menu items={navLinks} variant="main" activeValue={activeSection} useCurrentPath/>
			<div className="ml-10">
				<AuthButton />
			</div>
		</header>
	)
}
