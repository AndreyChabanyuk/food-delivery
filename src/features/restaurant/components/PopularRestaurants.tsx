'use client'
import Heading from '@/shared/ui/Heading'
import { useRestaurants } from '@/features/restaurant/api/useRestaurants'
import { useEffect } from 'react'
import { CatalogCard } from '@/shared/ui/CatalogCard/CatalogCard'


export function PopularRestaurants() {
    
      const { data, isLoading }  = useRestaurants({ limit: 3 })
      useEffect(() => {
            console.log(data)
        }, [data])
      if(isLoading) return <div>Loading...</div>
	return (
		<section className='layout-container'>
			<Heading level='h2' className='text-3xl font-bold mb-4'>
				Popular Restaurants
			</Heading>
			{/* <h1 className='text-3xl font-bold mb-4'>Popular Restaurants</h1> */}
			<div className='grid grid-cols-6 gap-4 '>
				{data?.map(restaurant => (
					<CatalogCard key={restaurant.id} items={restaurant} />
				))}
			</div>
		</section>
	)
}
