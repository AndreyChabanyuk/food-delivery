'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { ManagedMenuItem } from './api';
import { useRestaurantMenu, useUpdateRestaurantMenuItem } from './api/useRestaurantMenu';
import { formatRubles } from '@/utils/formatRubles';

type VariantDraft = { id: string; name: string; price: string };
type IngredientDraft = Omit<
  ManagedMenuItem['ingredients'][number],
  | 'id'
  | 'position'
  | 'gramsPerReferenceServing'
  | 'proteinPerReferenceServing'
  | 'fatPerReferenceServing'
  | 'carbsPerReferenceServing'
  | 'caloriesPerReferenceServing'
> & {
  gramsPerReferenceServing: string;
  proteinPerReferenceServing: string;
  fatPerReferenceServing: string;
  carbsPerReferenceServing: string;
  caloriesPerReferenceServing: string;
};
type ItemDraft = {
  catalogVersion: number;
  name: string;
  description: string;
  isActive: boolean;
  tasteProfile: ManagedMenuItem['tasteProfile'];
  variants: VariantDraft[];
  ingredients: IngredientDraft[];
};

type Props = {
  restaurantId: string;
  canEdit: boolean;
};

function createDraft(item: ManagedMenuItem): ItemDraft {
  return {
    catalogVersion: item.catalogVersion,
    name: item.name,
    description: item.description ?? '',
    isActive: item.isActive,
    tasteProfile: item.tasteProfile,
    variants: item.variants.map(({ id, name, price }) => ({
      id,
      name,
      price: String(price),
    })),
    ingredients: item.ingredients.map((ingredient) => ({
      ...ingredient,
      gramsPerReferenceServing: String(ingredient.gramsPerReferenceServing),
      proteinPerReferenceServing: String(ingredient.proteinPerReferenceServing),
      fatPerReferenceServing: String(ingredient.fatPerReferenceServing),
      carbsPerReferenceServing: String(ingredient.carbsPerReferenceServing),
      caloriesPerReferenceServing: String(ingredient.caloriesPerReferenceServing),
    })),
  };
}

export function RestaurantMenuWorkspace({ restaurantId, canEdit }: Props) {
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ItemDraft | null>(null);
  const menuQuery = useRestaurantMenu(restaurantId);
  const saveMutation = useUpdateRestaurantMenuItem(restaurantId);

  const saveItem = (itemId: string, itemDraft: ItemDraft) => {
    saveMutation.mutate({
      itemId,
      body: {
        catalogVersion: itemDraft.catalogVersion,
        name: itemDraft.name.trim(),
        description: itemDraft.description.trim(),
        isActive: itemDraft.isActive,
        tasteProfile: itemDraft.tasteProfile,
        variants: itemDraft.variants.map((variant) => ({
          id: variant.id,
          name: variant.name.trim(),
          price: Number(variant.price),
        })),
        ingredients: itemDraft.ingredients.filter(({ name }) => name.trim()).map((ingredient, position) => ({
          name: ingredient.name.trim(),
          isRequired: ingredient.isRequired,
          canRemove: ingredient.canRemove,
          gramsPerReferenceServing: Number(ingredient.gramsPerReferenceServing),
          proteinPerReferenceServing: Number(ingredient.proteinPerReferenceServing),
          fatPerReferenceServing: Number(ingredient.fatPerReferenceServing),
          carbsPerReferenceServing: Number(ingredient.carbsPerReferenceServing),
          caloriesPerReferenceServing: Number(ingredient.caloriesPerReferenceServing),
          nutritionIsEstimate: ingredient.nutritionIsEstimate,
          position,
        })),
      },
    }, {
      onSuccess: () => {
        setEditingItemId(null);
        setDraft(null);
      },
    });
  };

  const beginEdit = (item: ManagedMenuItem) => {
    setEditingItemId(item.id);
    setDraft(createDraft(item));
    saveMutation.reset();
  };

  const cancelEdit = () => {
    setEditingItemId(null);
    setDraft(null);
    saveMutation.reset();
  };

  if (menuQuery.isLoading) {
    return <p className="rounded-2xl border bg-white p-6 text-gray-600">Загружаем меню ресторана…</p>;
  }

  if (menuQuery.isError) {
    return (
      <section className="rounded-2xl border bg-white p-6">
        <p role="alert" className="text-red-700">{menuQuery.error.message}</p>
        <button type="button" onClick={() => void menuQuery.refetch()} className="mt-4 cursor-pointer rounded-xl border px-4 py-2 font-medium hover:bg-gray-50">
          Повторить
        </button>
      </section>
    );
  }

  const menus = menuQuery.data ?? [];
  const hasItems = menus.some((menu) => menu.categories.some((category) => category.items.length > 0));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Меню ресторана</h2>
        <p className="mt-1 text-gray-600">
          Здесь можно обновлять названия, описания, цены и доступность блюд. Сохранённые изменения сразу появятся на сайте.
        </p>
      </div>

      {!canEdit && (
        <p className="rounded-xl bg-blue-50 p-4 text-blue-900">Просмотр доступен. Изменять меню может только менеджер ресторана.</p>
      )}
      {saveMutation.isError && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{saveMutation.error.message}</p>
      )}
      {!hasItems && <p className="rounded-2xl border bg-white p-6 text-gray-600">В меню пока нет блюд.</p>}

      {menus.map((menu) => (
        <section key={menu.id} className="space-y-6">
          {menus.length > 1 && <h3 className="text-xl font-semibold">{menu.name}</h3>}
          {menu.categories.filter((category) => category.items.length > 0).map((category) => (
            <section key={category.id}>
              <h3 className="mb-3 text-xl font-semibold">{category.name}</h3>
              <div className="grid gap-4 xl:grid-cols-2">
                {category.items.map((item) => {
                  const isEditing = editingItemId === item.id && draft !== null;
                  return (
                    <article key={item.id} className="overflow-hidden rounded-2xl border bg-white">
                      <div className="flex min-w-0 gap-4 p-4 sm:p-5">
                        <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-[#fff4ee] sm:size-28">
                          {item.image?.startsWith('/') && item.image !== '/url' ? (
                            <Image src={item.image} alt={item.name} fill sizes="112px" className="object-contain p-2" />
                          ) : (
                            <div className="flex h-full items-center justify-center px-2 text-center text-xs text-gray-500">Фото не добавлено</div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <h4 className="font-semibold text-[#03081f]">{item.name}</h4>
                            <span className={`rounded-full px-3 py-1 text-xs font-medium ${item.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                              {item.isActive ? 'Доступно' : 'Скрыто'}
                            </span>
                          </div>
                          {item.description && <p className="mt-2 line-clamp-2 text-sm text-gray-600">{item.description}</p>}
                          <p className="mt-2 text-xs font-medium text-gray-500">
                            Вкус: {item.tasteProfile === 'SWEET' ? 'сладкое' : item.tasteProfile === 'SAVORY' ? 'солёное' : 'не указан'}
                          </p>
                          <ul className="mt-3 space-y-1 text-sm">
                            {item.variants.map((variant) => (
                              <li key={variant.id} className="flex justify-between gap-3">
                                <span className="text-gray-600">{variant.name}</span>
                                <span className="shrink-0 font-medium">{formatRubles(variant.price)}</span>
                              </li>
                            ))}
                          </ul>
                          {canEdit && !isEditing && (
                            <button type="button" onClick={() => beginEdit(item)} className="mt-4 cursor-pointer rounded-lg border border-orange-300 px-3 py-2 text-sm font-semibold text-orange-700 hover:bg-orange-50">
                              Изменить
                            </button>
                          )}
                        </div>
                      </div>

                      {isEditing && draft && (
                        <form
                          className="space-y-4 border-t bg-gray-50 p-4 sm:p-5"
                          onSubmit={(event) => {
                            event.preventDefault();
                            saveItem(item.id, draft);
                          }}
                        >
                          <label className="block space-y-1 text-sm font-medium">
                            <span>Название</span>
                            <input required maxLength={160} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className="w-full rounded-lg border bg-white px-3 py-2" />
                          </label>
                          <label className="block space-y-1 text-sm font-medium">
                            <span>Описание</span>
                            <textarea maxLength={2000} rows={3} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} className="w-full resize-y rounded-lg border bg-white px-3 py-2" />
                          </label>
                          <label className="block space-y-1 text-sm font-medium">
                            <span>Вкус для поиска</span>
                            <select
                              value={draft.tasteProfile}
                              onChange={(event) => {
                                const tasteProfile = event.target.value;
                                if (tasteProfile === 'SWEET' || tasteProfile === 'SAVORY' || tasteProfile === 'NEUTRAL') {
                                  setDraft({ ...draft, tasteProfile });
                                }
                              }}
                              className="w-full rounded-lg border bg-white px-3 py-2"
                            >
                              <option value="SWEET">Сладкое</option>
                              <option value="SAVORY">Солёное / несладкое</option>
                              <option value="NEUTRAL">Не указывать</option>
                            </select>
                          </label>
                          <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
                            <input type="checkbox" checked={draft.isActive} onChange={(event) => setDraft({ ...draft, isActive: event.target.checked })} className="size-4 accent-orange-500" />
                            Доступно для заказа
                          </label>
                          <fieldset className="space-y-3">
                            <legend className="mb-2 text-sm font-semibold">Варианты и цены</legend>
                            {draft.variants.map((variant, index) => (
                              <div key={variant.id} className="grid gap-2 sm:grid-cols-[1fr_140px]">
                                <label className="space-y-1 text-xs text-gray-600">
                                  <span>Размер / вариант</span>
                                  <input required maxLength={80} value={variant.name} onChange={(event) => setDraft({ ...draft, variants: draft.variants.map((entry, entryIndex) => entryIndex === index ? { ...entry, name: event.target.value } : entry) })} className="w-full rounded-lg border bg-white px-3 py-2 text-sm text-gray-900" />
                                </label>
                                <label className="space-y-1 text-xs text-gray-600">
                                  <span>Цена, ₽</span>
                                  <input required type="number" min={0} max={1000000} step={1} value={variant.price} onChange={(event) => setDraft({ ...draft, variants: draft.variants.map((entry, entryIndex) => entryIndex === index ? { ...entry, price: event.target.value } : entry) })} className="w-full rounded-lg border bg-white px-3 py-2 text-sm text-gray-900" />
                                </label>
                              </div>
                            ))}
                          </fieldset>
                          <fieldset className="space-y-3 rounded-xl border bg-white p-4">
                            <legend className="px-1 text-sm font-semibold">Состав блюда</legend>
                            <p className="text-xs text-gray-600">Обязательная основа блюда защищена. Для остальных ингредиентов менеджер может разрешить или запретить исключение клиентом.</p>
                            <p className="text-xs text-gray-600">Пищевая ценность ингредиента указана на базовую порцию блюда; для пиццы это 30 см. Эти значения используются для ориентировочного пересчёта КБЖУ.</p>
                            {draft.ingredients.map((ingredient, index) => (
                              <div key={`${item.id}-ingredient-${index}`} className="space-y-3 rounded-lg border border-gray-100 p-3">
                                <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto] sm:items-center">
                                <input required maxLength={80} value={ingredient.name} disabled={ingredient.isRequired} aria-label="Название ингредиента" onChange={(event) => setDraft({ ...draft, ingredients: draft.ingredients.map((entry, entryIndex) => entryIndex === index ? { ...entry, name: event.target.value } : entry) })} className="w-full rounded-lg border px-3 py-2 text-sm disabled:bg-gray-100" />
                                <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-700">
                                  <input type="checkbox" checked={ingredient.canRemove} disabled={ingredient.isRequired} onChange={(event) => setDraft({ ...draft, ingredients: draft.ingredients.map((entry, entryIndex) => entryIndex === index ? { ...entry, canRemove: event.target.checked } : entry) })} className="size-4 accent-orange-500" />
                                  Клиент может убрать
                                </label>
                                <button type="button" disabled={ingredient.isRequired} onClick={() => setDraft({ ...draft, ingredients: draft.ingredients.filter((_, entryIndex) => entryIndex !== index) })} className="cursor-pointer rounded-lg border px-3 py-2 text-sm text-red-700 disabled:cursor-not-allowed disabled:opacity-40">Удалить</button>
                                </div>
                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                                  {([
                                    ['Масса, г', 'gramsPerReferenceServing', '0.1'],
                                    ['Белки, г', 'proteinPerReferenceServing', '0.1'],
                                    ['Жиры, г', 'fatPerReferenceServing', '0.1'],
                                    ['Углеводы, г', 'carbsPerReferenceServing', '0.1'],
                                    ['Ккал', 'caloriesPerReferenceServing', '1'],
                                  ] as const).map(([label, field, step]) => (
                                    <label key={field} className="space-y-1 text-xs text-gray-600">
                                      <span>{label} на базовую порцию</span>
                                      <input required type="number" min={field === 'gramsPerReferenceServing' ? 0.1 : 0} step={step} value={ingredient[field]} onChange={(event) => setDraft({ ...draft, ingredients: draft.ingredients.map((entry, entryIndex) => entryIndex === index ? { ...entry, [field]: event.target.value } : entry) })} className="w-full rounded-lg border px-2 py-1.5 text-sm text-gray-900" />
                                    </label>
                                  ))}
                                </div>
                                <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-700">
                                  <input type="checkbox" checked={ingredient.nutritionIsEstimate} onChange={(event) => setDraft({ ...draft, ingredients: draft.ingredients.map((entry, entryIndex) => entryIndex === index ? { ...entry, nutritionIsEstimate: event.target.checked } : entry) })} className="size-4 accent-orange-500" />
                                  Вклад в КБЖУ указан ориентировочно
                                </label>
                              </div>
                            ))}
                            <button type="button" onClick={() => setDraft({ ...draft, ingredients: [...draft.ingredients, { name: '', isRequired: false, canRemove: true, gramsPerReferenceServing: '1', proteinPerReferenceServing: '0', fatPerReferenceServing: '0', carbsPerReferenceServing: '0', caloriesPerReferenceServing: '0', nutritionIsEstimate: true }] })} className="cursor-pointer rounded-lg border border-orange-300 px-3 py-2 text-sm font-medium text-orange-700 hover:bg-orange-50">Добавить ингредиент</button>
                          </fieldset>
                          <div className="flex flex-wrap gap-2">
                            <button type="submit" disabled={saveMutation.isPending} className="cursor-pointer rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50">
                              {saveMutation.isPending ? 'Сохраняем…' : 'Сохранить'}
                            </button>
                            <button type="button" disabled={saveMutation.isPending} onClick={cancelEdit} className="cursor-pointer rounded-lg border px-4 py-2 font-medium hover:bg-white disabled:cursor-not-allowed disabled:opacity-50">
                              Отмена
                            </button>
                          </div>
                        </form>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </section>
      ))}
    </div>
  );
}
