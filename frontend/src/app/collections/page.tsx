'use client';

import { CollectionCard } from '@/features/collections/components/CollectionCard';
import { useFeaturedCollections } from '@/features/collections/api/useCollections';
import Heading from '@/shared/ui/Heading';

export default function CollectionsPage() {
  const { data, isLoading, isError } = useFeaturedCollections();

  return (
    <section className="mx-auto w-full max-w-350 py-4">
      <Heading level="h1" className="mb-2 text-2xl font-bold sm:text-3xl">
        Подборки для вашего заказа
      </Heading>
      <p className="mb-6 max-w-2xl text-sm text-gray-600 sm:text-base">
        Выберите готовую идею, посмотрите состав и откройте меню заведения.
      </p>
      {isLoading && <p className="text-sm text-gray-500">Загружаем подборки…</p>}
      {isError && <p className="text-sm text-red-600">Не удалось загрузить подборки. Попробуйте обновить страницу.</p>}
      {!isLoading && !isError && !data?.length && <p className="text-sm text-gray-500">Пока нет доступных подборок.</p>}
      <div role="list" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data?.map((collection) => <CollectionCard key={collection.id} collection={collection} />)}
      </div>
    </section>
  );
}
