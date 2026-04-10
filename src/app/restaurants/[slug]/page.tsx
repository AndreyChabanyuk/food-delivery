'use client'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'


async function getRestaurant(slug: string) {
    const res = await fetch(`/api/restaurants/${slug}`)
    if(!res.ok) throw new Error('Error')
    return res.json()
}

export default function RestarauntPage() {
    const params = useParams()
    const slug = params.slug as string

    const {data, isLoading} = useQuery({
        queryKey: ['restaurant', slug],
        queryFn: () => getRestaurant(slug)
    })

    if(isLoading) return <div>Loading...</div>

    return (
			<div className='p-6'>
				<h1 className='text-3xl font-bold mb-6'>(data.name)</h1>
				{data.menus.map((menu: any) => (
					<div key={menu.id} className='mb-8'>
						<h2 className='text-xl font-semibold mb-4'>{menu.name}</h2>

						{menu.categories.map((cat: any) => (
							<div key={cat.id} className='mb-6'>
								<h3 className='font-bold'>{cat.name}</h3>

								<div className='grid grid-cols-2 gap-4 mt-2'>
									{cat.items.map((item: any) => (
										<div key={item.id} className='border p-3 rounded'>
											<div className='font-semibold'>{item.name}</div>

											<div className='text-sm text-gray-500'>
												{item.variants.map((v: any) => v.price).join(' / ')}
											</div>
										</div>
									))}
								</div>
							</div>
						))}
					</div>
				))}
			</div>
		)
}


/* UI → React Query → API → Prisma → DB */