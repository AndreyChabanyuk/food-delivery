'use client'
import Heading from '@/shared/ui/Heading'
import { useCategories } from '@/features/categories/api/useCategories'
import { useEffect } from 'react'
import { CatalogCard } from '@/shared/ui/CatalogCard/CatalogCard'


export function PopularCategories() {
    
      const { data, isLoading }  = useCategories({limit: 6})
      useEffect(() => {
            console.log(data)
        }, [data])
      if(isLoading) return <div>Loading...</div>
    return (
			<section className='layout-container'>
				<Heading level='h2' className='text-3xl font-bold mb-4'>
					Popular Categories
				</Heading>
				<div className='grid grid-cols-6 gap-4 '>
					{data?.map(category => (
						<CatalogCard key={category.id} items={category} variant='category' />
					))}
				</div>
			</section>
		)
}
