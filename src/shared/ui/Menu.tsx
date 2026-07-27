"use client"

import { cn } from '@/utils/utils'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

type TMenuItem = {
	id: string
	href: string
	label: string
}


type Variant = 'main' | 'second' | 'third' | 'subsection'

type Props = {
	items: TMenuItem[];
	variant?: Variant
	activeValue?: string
	useCurrentPath?: boolean
}
 
	const variants = {
		main: {
			color: 'text-white',
			bg: 'bg-secondary',
			border: '',
			list: 'flex justify-between gap-3',
			indent: 'ml-50',
			item: '',
		},
		second: {
			bg: 'bg-white',
			color: 'text-primary',
			border: 'border border-secondary',
			list: '',
			indent: '',
			item: '',
		},
		third: {
			bg: 'bg-white',
			color: 'text-primary',
			border: 'border border-secondary',
			list: 'flex justify-between gap-3',
			indent: 'ml-50',
			item: '',
		},
		subsection: {
			bg: 'bg-secondary',
			color: 'text-primary',
			border: 'border border-secondary',
			list: 'gap-5 flex flex-col',
			indent: 'w-[350px] shrink-0',
			item: 'block w-full text-center',
		},
	}


export function Menu({items, variant = 'main', activeValue, useCurrentPath = false} :Props) {
  const pathname = usePathname()	
  const styles = variants[variant]
  return (
		<nav className={cn(styles.indent)}>
			<ul className={cn(styles.list)}>
				{items.map(link => {
					const isActive =
						useCurrentPath ?
							pathname === link.href
							: activeValue === link.id
					return (
						<li key={link.href}>
							<Link
								href={link.href}
								className={cn('px-5 py-3 rounded-full font-semibold transition-all duration-200',styles.item, isActive && [styles.bg, styles.color, styles.border])}
								scroll={false}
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