'use client'
import Link from 'next/link'
import Image from 'next/image'
import Heading from '@/shared/ui/Heading'

type Props = {
    restaurant: any
}

export function RestaurantCard({restaurant}: Props) {
    
    
    return (
			<Link
				key={restaurant.id}
				href={`/restaurants/${restaurant.slug}`}
				className='border rounded-xl hover:shadow overflow-hidden'
			>
				<div className='relative h-50 w-full'>
					<Image
						src={restaurant.image}
						alt={restaurant.name}
						fill
						className='rounded-t-xl'
					/>
				</div>
				<div className='relative flex justify-center items-center h-15.75 rounded-b-xl w-full bg-secondary '>
					<Heading
						level='h3'
						className='text-xl font-semibold text-white [text-shadow:0_1px_2px_rgba(0,0,0,1)]'
					>
						{restaurant.name}
					</Heading>
				</div>
			</Link>
		)
}
