import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import MenuItemClient from './MenuItemClient'
import { getPublicMenuItem } from '@/shared/api/catalog.server'

type PageProps = { params: Promise<{ slug: string; itemId: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, itemId } = await params
  const item = await getPublicMenuItem(slug, itemId)
  if (!item) return { title: 'Блюдо не найдено' }
  return {
    title: `${item.name} — ${item.category.menu.restaurant.name}`,
    description:
      item.description ||
      `${item.name} в меню ресторана ${item.category.menu.restaurant.name}. Состав, пищевая ценность и цена.`,
    openGraph: item.image ? { images: [item.image] } : undefined,
  }
}

export default async function MenuItemPage({ params }: PageProps) {
  const { slug, itemId } = await params
  const item = await getPublicMenuItem(slug, itemId)
  if (!item) notFound()
  return <MenuItemClient data={item} />
}
