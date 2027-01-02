import type { Metadata } from 'next'
import { About } from '@/widgets/About'
import HeroBanner from '@/widgets/hero-banner/HeroBanner'
import { PopularRestaurants } from '@/features/restaurant/components/PopularRestaurants'
import { PopularCategories } from '@/features/categories/components/PopularCategories'
import { PopularDiscounts } from '@/features/discounts/components/PopularDiscounts'
import { FeaturedCollections } from '@/features/collections/components/FeaturedCollections'
import { HomeSearchShell } from '@/features/search/components/HomeSearchShell'
import {
  getFeaturedCollections,
  getFeaturedPromotions,
  getPopularCategories,
  getPopularRestaurants,
} from '@/shared/api/catalog.server'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

export default async function HomePage() {
  const [restaurants, categories, promotions, collections] = await Promise.all([
    getPopularRestaurants(),
    getPopularCategories(),
    getFeaturedPromotions(),
    getFeaturedCollections(),
  ])

  return (
    <HomeSearchShell>
      <HeroBanner />
      <PopularRestaurants initialData={restaurants} />
      <PopularCategories initialData={categories} />
      <PopularDiscounts initialData={promotions} />
      <FeaturedCollections initialData={collections} />
      <About />
    </HomeSearchShell>
  )
}
