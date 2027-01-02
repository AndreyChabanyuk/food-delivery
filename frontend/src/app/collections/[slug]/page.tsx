import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import CollectionDetailsClient from './CollectionDetailsClient'
import { getPublicCollection } from '@/shared/api/catalog.server'

type PageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const collection = await getPublicCollection(slug)
  if (!collection) {
    return {
      title: 'Подборка не найдена',
      robots: { index: false, follow: false },
    }
  }
  const title = `${collection.title} — подборка блюд`
  const description = collection.description || `Состав и стоимость подборки «${collection.title}».`
  const url = `/collections/${encodeURIComponent(slug)}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      title,
      description,
      url,
      images: collection.coverImage ? [collection.coverImage] : undefined,
    },
    twitter: {
      card: collection.coverImage ? 'summary_large_image' : 'summary',
      title,
      description,
      images: collection.coverImage ? [collection.coverImage] : undefined,
    },
  }
}

export default async function CollectionDetailsPage({ params }: PageProps) {
  const { slug } = await params
  const collection = await getPublicCollection(slug)
  if (!collection) notFound()
  return <CollectionDetailsClient data={collection} />
}
