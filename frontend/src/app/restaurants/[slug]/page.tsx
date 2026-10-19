'use client'

import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import { useCartStore } from '@/features/cart/store/cart.store'
import { useEffect, useState } from 'react'
import CloseIcon from '@/shared/ui/icons/CloseIcon'
import Button from '@/shared/ui/Button'
import { formatRubles } from '@/utils/formatRubles'

async function getRestaurant(slug: string) {
	const res = await fetch(`/api/restaurants/${slug}`)
	if (!res.ok) throw new Error('Error')
	return res.json()
}

export default function RestarauntPage() {
	const params = useParams()
	const slug = params.slug as string

	const addItem =  useCartStore(s => s.addItem)
	
	const items = useCartStore(s => s.items)

	const [selectedItem, setSelectedItem] = useState<any | null>(null)
	useEffect(() => {
		console.log('Cart updated', items)
		console.log(selectedItem)
	}, [items, selectedItem])
	const { data, isLoading } = useQuery({
		queryKey: ['restaurant', slug],
		queryFn: () => getRestaurant(slug),
	})

	if (isLoading) return <div>Loading...</div>
	if (!data) return <div>No data</div>

	return (
		<>
			<div>
				<h1 className='text-3xl font-bold mb-6'>{data.name}</h1>

				{data.menus.map((menu: any) => (
					<div key={menu.id} className='mb-8'>
						<h2 className='text-xl font-semibold mb-4'>{menu.name}</h2>

						{menu.categories.map((cat: any) => (
							<div key={cat.id} className='mb-6'>
								<h3 className='font-bold'>{cat.name}</h3>

								<div className='grid grid-cols-2 gap-4 mt-2'>
									{cat.items.map((item: any) => (
										<div
											key={item.id}
											className='border p-3 rounded cursor-pointer'
											onClick={() => setSelectedItem(item)}
										>
											<div className='font-semibold'>{item.name}</div>

											<div className='text-sm text-gray-500'>
								{item.variants.map((v: any) => formatRubles(v.price)).join(' / ')}
											</div>
										</div>
									))}
								</div>
							</div>
						))}
					</div>
				))}
			</div>

			{/* 🔥 МОДАЛКА */}
			{selectedItem && (
				<div
					className='fixed inset-0 bg-black/50 flex items-center justify-center'
					onClick={() => setSelectedItem(null)}
				>
					<div
						className='bg-white p-6 rounded w-100'
						onClick={e => e.stopPropagation()}
					>
						<div className='flex justify-between'>
							<h2 className='text-xl font-bold mb-2'>{selectedItem.name}</h2>
							<CloseIcon
								onClick={() => setSelectedItem(null)}
								className='cursor-pointer'
							/>
						</div>

						<p className='text-gray-600 mb-4'>{selectedItem.description}</p>

						<div className='mb-4'>
							{selectedItem.variants.map((v: any) => (
								<div className='flex items-center justify-between' key={v.id}>
									<h2>
										{v.name} - {formatRubles(v.price)}
										
									</h2>
									<Button
										onClick={e => {
											e.stopPropagation()
											addItem({
												variantId: v.id,
												quantity: 1,
												modifiers: [],
												price: v.price,
												name: selectedItem.name,
												variantName: v.name,
												image: selectedItem.image ?? null,
											})
											setSelectedItem(null)
										}}
										className='mt-2 bg-black text-white px-3 py-1 rounded'
									>
										Добавить
									</Button>
									
								</div>
							))}
						</div>
					</div>
				</div>
			)}
		</>
	)
}

/* 1. */
/* UI → React Query → API → Prisma → DB */

/* 2. кнопка → addItem → zustand store → state обновился */
