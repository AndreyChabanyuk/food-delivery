'use client'
import Link from 'next/link'
import Image from 'next/image'
import Heading from '@/shared/ui/Heading'
import { cn } from '@/utils/utils'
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
		height: 'min-h-16 px-3 py-3'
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
			className="group block min-w-0 overflow-hidden rounded-xl border border-gray-200 transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
		>
			<div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100">
				<Image
					src={items.image}
					alt={items.name}
					fill
					sizes="(min-width: 900px) 33vw, (min-width: 560px) 50vw, 100vw"
					className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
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
							'font-extrabold leading-snug [overflow-wrap:anywhere]',
							variant === 'restaurant' ? 'text-center text-base sm:text-lg' : 'text-[18px]',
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
