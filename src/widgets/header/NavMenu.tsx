'use client'

import Link from 'next/link'



export default function NavMenu() {

     const navLinks = [
				{
					href: '/',
					label: 'Главная страница',
				},
				{
					href: '/menu',
					label: 'Обзор меню',
				},
				{
					href: '/track_order',
					label: 'Отслеживание заказа',
				},
				
			]
    


    return (
			<nav className="ml-50">
				<ul className='flex justify-between gap-10'>
					{navLinks.map(link => (
						<li key={link.href}>
							<Link  href={link.href}>{link.label}</Link>
						</li>
					))}
				</ul>
			</nav>
		)
}
