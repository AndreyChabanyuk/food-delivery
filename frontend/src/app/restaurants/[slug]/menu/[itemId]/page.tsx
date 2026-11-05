"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useCartStore } from "@/features/cart/store/cart.store";
import { useMenuItem } from "@/features/restaurant/api/useRestaurants";
import BackLink from "@/shared/ui/BackLink";
import { formatRubles } from "@/utils/formatRubles";

type NutritionValue = {
  label: string;
  value: number | null;
  unit: string;
};

type NutritionPanelProps = {
  title: string;
  values: NutritionValue[];
};

function NutritionPanel({ title, values }: NutritionPanelProps) {
  const hasNutrition = values.some(({ value }) => value !== null);
  return (
    <div className="rounded-2xl bg-white/80 p-5">
      <h3 className="mb-4 font-semibold">{title}</h3>
      {hasNutrition ? (
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          {values.map(({ label, value, unit }) => (
            <div key={label}>
              <div className="text-sm text-gray-600">{label}</div>
              <div className="mt-1 font-semibold">{value === null ? "—" : `${new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1 }).format(value)} ${unit}`}</div>
            </div>
          ))}
        </div>
      ) : <p className="text-sm text-gray-600">КБЖУ для этой порции не указано.</p>}
    </div>
  );
}

export default function MenuItemPage() {
  const params = useParams<{ slug: string; itemId: string }>();
  const addItem = useCartStore((state) => state.addItem);
  const { data, isLoading, isError } = useMenuItem(params.slug, params.itemId);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const selectedVariant = data?.variants.find((variant) => variant.id === selectedVariantId) ?? data?.variants[0];

  if (isLoading) return <main className="mx-auto max-w-5xl px-5 py-12 text-gray-600">Загружаем блюдо…</main>;
  if (isError || !data) return <main className="mx-auto max-w-5xl px-5 py-12 text-red-600">Не удалось загрузить блюдо.</main>;

  return (
    <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
      <BackLink href={`/restaurants/${data.category.menu.restaurant.slug}`}>{data.category.menu.restaurant.name}</BackLink>
      <div className="grid overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm md:grid-cols-2">
        <div className="relative min-h-[320px] bg-[#fff4ee] sm:min-h-[440px]">
          {data.image?.startsWith("/") && data.image !== "/url" ? (
            <Image src={data.image} alt={data.name} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-contain p-8" priority />
          ) : data.category.image?.startsWith("/") && data.category.image !== "/url" ? (
            <Image src={data.category.image} alt={data.name} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-contain p-8" priority />
          ) : <div className="flex h-full min-h-[320px] items-center justify-center text-gray-500">Фото блюда скоро появится</div>}
        </div>
        <div className="flex flex-col p-6 sm:p-8">
          <p className="text-sm font-medium text-secondary">{data.category.menu.restaurant.name} · {data.category.name}</p>
          <h1 className="mt-2 text-3xl font-bold text-[#03081f]">{data.name}</h1>
          <p className="mt-4 leading-7 text-gray-700">{data.description || "Описание блюда пока не добавлено."}</p>
          <div className="mt-6">
            <h2 className="mb-3 font-semibold">Выберите порцию</h2>
            <div className="space-y-2">
              {data.variants.map((variant) => (
                <label key={variant.id} className="flex cursor-pointer items-center justify-between rounded-xl border border-gray-200 p-4 has-[:checked]:border-secondary has-[:checked]:bg-orange-50">
                  <span className="flex items-center gap-3"><input type="radio" name="variant" checked={selectedVariant?.id === variant.id} onChange={() => setSelectedVariantId(variant.id)} />{variant.name}</span>
                  <span className="font-semibold">{formatRubles(variant.price)}</span>
                </label>
              ))}
            </div>
          </div>
          {selectedVariant ? (
            <div className="mt-6 space-y-3">
              <NutritionPanel title={selectedVariant.servingGrams ? `На порцию · ${selectedVariant.servingGrams} г` : "На порцию"} values={[
                { label: "Белки", value: selectedVariant.proteinPerServing, unit: "г" },
                { label: "Жиры", value: selectedVariant.fatPerServing, unit: "г" },
                { label: "Углеводы", value: selectedVariant.carbsPerServing, unit: "г" },
                { label: "Калории", value: selectedVariant.caloriesPerServing, unit: "ккал" },
              ]} />
              {(selectedVariant.proteinPer100g !== null || selectedVariant.fatPer100g !== null || selectedVariant.carbsPer100g !== null || selectedVariant.caloriesPer100g !== null) ? (
              <NutritionPanel title="На 100 г" values={[
                  { label: "Белки", value: selectedVariant.proteinPer100g, unit: "г" },
                  { label: "Жиры", value: selectedVariant.fatPer100g, unit: "г" },
                  { label: "Углеводы", value: selectedVariant.carbsPer100g, unit: "г" },
                  { label: "Калории", value: selectedVariant.caloriesPer100g, unit: "ккал" },
                ]} />
              ) : null}
              {selectedVariant.nutritionSourceUrl ? <a href={selectedVariant.nutritionSourceUrl} target="_blank" rel="noreferrer" className="inline-block text-xs text-gray-500 underline">Источник пищевой ценности</a> : null}
            </div>
          ) : <p className="mt-6 text-sm text-gray-600">Для блюда пока не настроены порции.</p>}
          <button
            type="button"
            disabled={!selectedVariant}
            onClick={() => selectedVariant && addItem({ variantId: selectedVariant.id, quantity: 1, modifiers: [], price: selectedVariant.price, name: data.name, variantName: selectedVariant.name, image: data.image })}
            className="mt-6 rounded-xl bg-secondary px-5 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Добавить в корзину{selectedVariant ? ` · ${formatRubles(selectedVariant.price)}` : ""}
          </button>
        </div>
      </div>
    </main>
  );
}
