"use client"

import { cn } from '@/utils/utils'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'
import ArrowBurgerIcon from './icons/ArrowBurgerIcon';

type TMenuItem = {
	id: string
	href: string
	label: string
	icon?: React.ReactNode
}


type Variant = 'main' | 'second' | 'third' | 'subsection' | 'burger'

type Props = {
	items: readonly TMenuItem[];
	variant?: Variant
	activeValue?: string
	useCurrentPath?: boolean,
	className?: string
	onItemClick?: () => void
}
 
	const variants = {
		main: {
			color: 'text-white',
			bg: 'bg-secondary',
			border: '',
			list: 'flex justify-between gap-3',
			indent: 'ml-50',
			item: '',
			arrow: false
		},
		second: {
			bg: 'bg-white',
			color: 'text-primary',
			border: 'border border-secondary',
			list: '',
			indent: '',
			item: '',
			arrow: false
		},
		third: {
			bg: 'bg-white',
			color: 'text-primary',
			border: 'border border-secondary',
			list: 'flex flex-wrap justify-start gap-2',
			indent: '',
			item: '',
			arrow: false
		},
		subsection: {
			bg: 'bg-secondary',
			color: 'text-primary',
			border: 'border border-secondary',
			list: 'flex flex-col gap-4 min-[1024px]:gap-15 min-[1400px]:gap-5 ',
			indent: 'w-full shrink-0 lg:w-[350px]',
			item: 'block min-h-14 w-full px-5 py-4 text-center',
			arrow: false
		},
		burger: {
			bg: 'bg-secondGrey',
			color: 'text-primary',
			border: '',
			list: 'flex flex-col gap-4',
			indent: 'w-full',
			item: 'flex items-center gap-4 w-full rounded-2xl bg-lightGrey max-[482px]:text-[14px]',
			arrow: true,
			arrowStyle: 'text-4xl'
		}
	}


export function Menu({className,items, variant = 'main', activeValue, useCurrentPath = false, onItemClick} :Props) {
  const pathname = usePathname()	
  const styles = variants[variant]
  return (
		<nav className={cn(styles.indent, className)}>
			<ul className={cn(styles.list,)}>
				{items.map(link => {
					const isActive =
						useCurrentPath ?
							pathname === link.href
							: activeValue === link.id
					return (
						<li key={link.id}>
							<Link
								href={link.href}
								onClick={onItemClick}
								className={cn('flex items-center p-3 rounded-full font-semibold transition-all duration-200',styles.item, isActive && [styles.bg, styles.color, styles.border])}
								scroll={false}
							>
							<div className="flex-1 max-[482px]:gap-2">
								{link.icon && link.icon}
								<span>{link.label}</span>
							</div>
							  {styles.arrow && <ArrowBurgerIcon className="max-[482px]:w-4 max-[482px]:h-4"/>}
							</Link>
						</li>
					)
				})}
			</ul>
		</nav>
	)
}
