'use client'
import LogoIcon from '@/shared/ui/icons/LogoIcon'
import NavMenu from './NavMenu'
import AuthButton from '@/features/auth/components/AuthButton'


export default function Header() {
	return (
		<header className='flex items-center mb-15 px-5'>
			<div className='flex-1'>
				<LogoIcon />
			</div>
			<NavMenu />
			<div className="ml-10">
				<AuthButton />
			</div>
		</header>
	)
}
