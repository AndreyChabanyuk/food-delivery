'use client'
import Link from 'next/link'
import Image from 'next/image'
import Heading from '@/shared/ui/Heading'
import { cn } from '@/utils/utils'
import { useEffect } from 'react'
import { pluralize } from '@/utils/pluralize'

  type Props = {
		items: any
		variant?: 'restaurant' | 'category'
	}
const variants = {
	restaurant: {
		bg: 'bg-secondary',
		text: 'text-white',
		textShadow: '[text-shadow:0_1px_2px_rgba(0,0,0,1)]',
		place: 'justify-center',
		padding: '',
		align: 'items-center',
		height: 'h-15.75'
	},
	category: {
		bg: 'bg-lightGrey',
		text: 'text-secondBackground',
		textShadow: '',
		place: 'justify-start',
		padding: 'p-5',
		align: 'items-stretch',
		height: 'h-full'
	},
}



export function CatalogCard({ items, variant = 'restaurant'}: Props) {
    const styles = variants[variant]
	return (
		<Link
			key={items.id}
			href={`/restaurants/${items.slug}`}
			className='border  rounded-xl hover:shadow overflow-hidden'
		>
			<div className='relative h-50 w-full'>
				<Image
					src={items.image}
					alt={items.name}
					fill
					className='rounded-t-xl'
				/>
			</div>
			<div
				className={cn(
					'relative flex rounded-b-xl w-full',
					styles.bg,
					styles.height,
					styles.align,
					styles.place,
					styles.padding,
				)}
			>
				<div>
					<Heading
						level='h3'
						className={cn(
							'text-[18px] font-extrabold',
							styles.text,
							styles.textShadow,
						)}
					>
						{items.name}
					</Heading>
					{items.restaurantsCount && <p className="text-secondary">{items.restaurantsCount} {pluralize(items.restaurantsCount,'ресторан','ресторана','ресторанов')}</p>}
				</div>
			</div>
		</Link>
	)
}
