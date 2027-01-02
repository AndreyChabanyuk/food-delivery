import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import MenuItemClient from './MenuItemClient'
import { getPublicMenuItem } from '@/shared/api/catalog.server'

type PageProps = { params: Promise<{ slug: string; itemId: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, itemId } = await params
  const item = await getPublicMenuItem(slug, itemId)
  if (!item) {
    return {
      title: 'Блюдо не найдено',
      robots: { index: false, follow: false },
    }
  }
  const restaurantName = item.category.menu.restaurant.name
  const title = `${item.name} — ${restaurantName}`
  const description = item.description ||
    `${item.name} в меню ресторана ${restaurantName}. Состав, пищевая ценность и цена.`
  const url = `/restaurants/${encodeURIComponent(slug)}/menu/${encodeURIComponent(itemId)}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      title,
      description,
      url,
      images: item.image ? [item.image] : undefined,
    },
    twitter: {
      card: item.image ? 'summary_large_image' : 'summary',
      title,
      description,
      images: item.image ? [item.image] : undefined,
    },
  }
}

export default async function MenuItemPage({ params }: PageProps) {
  const { slug, itemId } = await params
  const item = await getPublicMenuItem(slug, itemId)
  if (!item) notFound()
  return <MenuItemClient data={item} />
}
