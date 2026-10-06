'use client'

import { useCategories } from '@/features/categories/api/useCategories'
import { CatalogCard } from '@/shared/ui/CatalogCard/CatalogCard'
import Heading from '@/shared/ui/Heading'

export function PopularCategories() {
	const { data, isLoading } = useCategories({ limit: 6 })

	return (
		<section className="layout-bottom w-full max-w-350">
			<Heading level="h2" className="mb-4 text-2xl font-bold sm:text-3xl">
				Популярные категории
			</Heading>
			{isLoading ? (
				<div
					aria-label="Загрузка категорий"
					className="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 min-[900px]:grid-cols-3 sm:gap-5"
				>
					{Array.from({ length: 6 }, (_, index) => (
						<div key={index} className="overflow-hidden rounded-xl border border-gray-200">
							<div className="aspect-[16/10] animate-pulse bg-gray-200" />
							<div className="h-16 animate-pulse bg-gray-100" />
						</div>
					))}
				</div>
			) : (
				<div className="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 min-[900px]:grid-cols-3 min-[1400px]:grid-cols-6 sm:gap-5">
					{data?.map(category => (
						<CatalogCard key={category.id} items={category} variant="category" />
					))}
				</div>
			)}
		</section>
	)
}
