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
					<section key={item.id} className='flex min-w-0 w-full flex-col items-center justify-between rounded-xl bg-secondGrey p-5 text-primary sm:p-6 last:min-[1024px]:col-span-2 justify-self-center last:min-[1400px]:col-span-1'>
						<Heading level='h2' className='mb-4 text-center text-base font-bold sm:text-[18px]'>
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
