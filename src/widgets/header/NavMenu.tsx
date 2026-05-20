'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'



export default function NavMenu() {
     const pathname = usePathname()
     const navLinks = [
				{
					href: '/',
					label: 'Главная страница',
				},
				{
					href: '/restaurants/',
					label: 'Обзор меню',
				},
				{
					href: '/track_order',
					label: 'Отслеживание заказа',
				},
				
			]
    const [style, setStyle] = useState(false)
    
    const chooseMenuItem = (label: string) => {
        navLinks.map(link => {
            if(link.label === label){
              setStyle(true)      
            } else {
              setStyle(false)
            }
        })
        
    }


    return (
			<nav className="ml-50">
				<ul className='flex justify-between gap-14'>
					{navLinks.map(link => {
                        const isActive = pathname === link.href

                        return (
                            <li key={link.href}>
                                <Link href={link.href}
                                    className={`px-5 py-3 rounded-full font-semibold transition-all duration-200 ${isActive ? 'bg-secondary text-white' : 'text-black hover:text-secondary'}`}
                                >
                                    {link.label}
                                </Link>
                            </li>
                        )
                    })}
				</ul>
			</nav>
		)
}
