import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import CollectionDetailsClient from './CollectionDetailsClient'
import { getPublicCollection } from '@/shared/api/catalog.server'

type PageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const collection = await getPublicCollection(slug)
  if (!collection) return { title: 'Подборка не найдена' }
  return {
    title: `${collection.title} — подборка блюд`,
    description: collection.description || `Состав и стоимость подборки «${collection.title}».`,
    openGraph: collection.coverImage ? { images: [collection.coverImage] } : undefined,
  }
}

export default async function CollectionDetailsPage({ params }: PageProps) {
  const { slug } = await params
  const collection = await getPublicCollection(slug)
  if (!collection) notFound()
  return <CollectionDetailsClient data={collection} />
}
