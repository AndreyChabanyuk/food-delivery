'use client'

import Heading from '@/shared/ui/Heading'
import Link from 'next/link'
import { ComponentType } from 'react'

type Item = {
	id: number
    title: string
    description: string
    image: ComponentType
}

type Props = {
    items: Item[]
}

export function CardHowWork({ items }: Props) {
	return (
		<>
			{items.map(item => {
				const Icon = item.image
				return (
					<section key={item.id} className='flex flex-col justify-between items-center pt-8.5 pb-6.75 pl-6.75 pr-5 w-59.5 rounded-xl text-primary  bg-secondGrey'>
						<Heading level='h2' className='text-2xl font-bold mb-4 text-center'>
							{item.title}
						</Heading>
						<Link href='/' className="mb-3" >
							<Icon />
						</Link>

						<p className='text-center'>{item.description}</p>
					</section>
				)
			})}
		</>
	)
}
