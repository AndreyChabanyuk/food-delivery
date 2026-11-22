"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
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
  const [includedIngredients, setIncludedIngredients] = useState<{ itemId: string; catalogVersion: number; ids: string[] } | null>(null);
  const [nutritionNoticeKey, setNutritionNoticeKey] = useState(0);
  const [showNutritionNotice, setShowNutritionNotice] = useState(false);
  const selectedVariant = data?.variants.find((variant) => variant.id === selectedVariantId) ?? data?.variants[0];
  const referenceVariant = data?.variants.find((variant) => /30\s*см/i.test(variant.name)) ?? data?.variants[Math.floor((data?.variants.length ?? 1) / 2)];
  const includedIngredientIds = useMemo(() => {
    const rememberedIngredients = includedIngredients;
    if (
      data &&
      rememberedIngredients &&
      rememberedIngredients.itemId === data.id &&
      rememberedIngredients.catalogVersion === data.catalogVersion
    ) {
      return rememberedIngredients.ids;
    }
    return data?.ingredients.filter(({ canRemove }) => canRemove).map(({ id }) => id) ?? [];
  }, [data, includedIngredients]);
  const removedIngredients = useMemo(() => data?.ingredients
    .filter(({ id, canRemove }) => canRemove && !includedIngredientIds.includes(id))
    .map(({ name }) => name) ?? [], [data?.ingredients, includedIngredientIds]);
  const nutrition = useMemo(() => {
    if (!selectedVariant) return null;
    const scale = selectedVariant.servingGrams && referenceVariant?.servingGrams
      ? selectedVariant.servingGrams / referenceVariant.servingGrams
      : 1;
    const excluded = data?.ingredients.filter(({ id, canRemove }) => canRemove && !includedIngredientIds.includes(id)) ?? [];
    const subtract = (base: number | null, field: 'proteinPerReferenceServing' | 'fatPerReferenceServing' | 'carbsPerReferenceServing' | 'caloriesPerReferenceServing') => base === null
      ? null
      : Math.max(0, Math.round((base - excluded.reduce((sum, ingredient) => sum + ingredient[field] * scale, 0)) * 10) / 10);
    const grams = selectedVariant.servingGrams === null
      ? null
      : Math.max(0, Math.round((selectedVariant.servingGrams - excluded.reduce((sum, ingredient) => sum + ingredient.gramsPerReferenceServing * scale, 0)) * 10) / 10);
    const per100 = (value: number | null) => value === null || !grams ? null : Math.round((value / grams) * 100 * 10) / 10;
    return {
      grams,
      protein: subtract(selectedVariant.proteinPerServing, 'proteinPerReferenceServing'),
      fat: subtract(selectedVariant.fatPerServing, 'fatPerReferenceServing'),
      carbs: subtract(selectedVariant.carbsPerServing, 'carbsPerReferenceServing'),
      calories: subtract(selectedVariant.caloriesPerServing, 'caloriesPerReferenceServing'),
      proteinPer100g: per100(subtract(selectedVariant.proteinPerServing, 'proteinPerReferenceServing')),
      fatPer100g: per100(subtract(selectedVariant.fatPerServing, 'fatPerReferenceServing')),
      carbsPer100g: per100(subtract(selectedVariant.carbsPerServing, 'carbsPerReferenceServing')),
      caloriesPer100g: per100(subtract(selectedVariant.caloriesPerServing, 'caloriesPerReferenceServing')),
      isEstimate: selectedVariant.nutritionIsEstimate || excluded.some(({ nutritionIsEstimate }) => nutritionIsEstimate),
    };
  }, [data?.ingredients, includedIngredientIds, referenceVariant?.servingGrams, selectedVariant]);

  useEffect(() => {
    if (!nutritionNoticeKey) return;
    const timeout = window.setTimeout(() => setShowNutritionNotice(false), 2500);
    return () => window.clearTimeout(timeout);
  }, [nutritionNoticeKey]);

  const toggleIngredient = (ingredientId: string, isIncluded: boolean) => {
    if (!data) return;
    setIncludedIngredients((current) => {
      const currentIds = current?.itemId === data.id && current.catalogVersion === data.catalogVersion ? current.ids : includedIngredientIds;
      return { itemId: data.id, catalogVersion: data.catalogVersion, ids: isIncluded ? [...currentIds, ingredientId] : currentIds.filter((id) => id !== ingredientId) };
    });
    setShowNutritionNotice(true);
    setNutritionNoticeKey((current) => current + 1);
  };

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
          {data.ingredients.some(({ canRemove }) => canRemove) && (
            <fieldset className="mt-6 rounded-2xl border border-gray-200 p-4">
              <legend className="px-1 font-semibold">Ингредиенты</legend>
              <p className="mb-3 text-sm text-gray-600">Снимите отметку, если хотите убрать ингредиент.</p>
              <div className="space-y-2">
                {data.ingredients.filter(({ canRemove }) => canRemove).map((ingredient) => (
                  <label key={ingredient.id} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-orange-50">
                    <input type="checkbox" checked={includedIngredientIds.includes(ingredient.id)} onChange={(event) => toggleIngredient(ingredient.id, event.target.checked)} className="size-4 accent-orange-500" />
                    <span>{ingredient.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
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
              <NutritionPanel title={nutrition?.grams ? `На порцию · ${nutrition.grams} г` : "На порцию"} values={[
                { label: "Белки", value: nutrition?.protein ?? null, unit: "г" },
                { label: "Жиры", value: nutrition?.fat ?? null, unit: "г" },
                { label: "Углеводы", value: nutrition?.carbs ?? null, unit: "г" },
                { label: "Калории", value: nutrition?.calories ?? null, unit: "ккал" },
              ]} />
              {nutrition?.isEstimate && <p className="text-xs text-gray-500">КБЖУ указаны ориентировочно и могут отличаться от фактических данных ресторана.</p>}
              {nutrition && (nutrition.proteinPer100g !== null || nutrition.fatPer100g !== null || nutrition.carbsPer100g !== null || nutrition.caloriesPer100g !== null) ? (
              <NutritionPanel title="На 100 г" values={[
                  { label: "Белки", value: nutrition?.proteinPer100g ?? null, unit: "г" },
                  { label: "Жиры", value: nutrition?.fatPer100g ?? null, unit: "г" },
                  { label: "Углеводы", value: nutrition?.carbsPer100g ?? null, unit: "г" },
                  { label: "Калории", value: nutrition?.caloriesPer100g ?? null, unit: "ккал" },
                ]} />
              ) : null}
              <p aria-live="polite" className={`min-h-5 text-sm text-green-700 transition-opacity ${showNutritionNotice ? 'opacity-100' : 'opacity-0'}`}>
                КБЖУ пересчитаны ориентировочно с учётом состава
              </p>
              {selectedVariant.nutritionSourceUrl ? <a href={selectedVariant.nutritionSourceUrl} target="_blank" rel="noreferrer" className="inline-block text-xs text-gray-500 underline">Источник пищевой ценности</a> : null}
            </div>
          ) : <p className="mt-6 text-sm text-gray-600">Для блюда пока не настроены порции.</p>}
          <button
            type="button"
            disabled={!selectedVariant}
            onClick={() => selectedVariant && addItem({ variantId: selectedVariant.id, quantity: 1, modifiers: [], removedIngredients, catalogVersion: data.catalogVersion, price: selectedVariant.price, name: data.name, variantName: selectedVariant.name, image: data.image })}
            className="mt-6 rounded-xl bg-secondary px-5 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Добавить в корзину{selectedVariant ? ` · ${formatRubles(selectedVariant.price)}` : ""}
          </button>
        </div>
      </div>
    </main>
  );
}
