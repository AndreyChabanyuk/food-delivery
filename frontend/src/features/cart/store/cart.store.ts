import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export type CartItem = {
  variantId: string
  quantity: number
  modifiers: string[]
  removedIngredients: string[]
  catalogVersion: number
  price: number
  priceSnapshot?: number
  name?: string
  variantName?: string
  image?: string | null
}

type CartStore = {
  items: CartItem[]
  ownerUserId: string | null
  addItem: (item: CartItem) => void
  addItems: (items: CartItem[]) => void
  removeItem: (item: CartItem) => void
  deleteItem: (item: CartItem) => void
  clearCart: () => void
  replaceItems: (items: CartItem[], ownerUserId: string | null) => void
}

export function isSameItem(a: CartItem, b: CartItem) {
  return (
    a.variantId === b.variantId &&
    a.catalogVersion === b.catalogVersion &&
    JSON.stringify([...a.modifiers].sort()) === JSON.stringify([...b.modifiers].sort()) &&
    JSON.stringify([...(a.removedIngredients ?? [])].sort()) ===
      JSON.stringify([...(b.removedIngredients ?? [])].sort())
  )
}

export function getCartItemTotal(item: CartItem) {
  return item.price * item.quantity
}

export function getCartTotals(items: CartItem[]) {
  return items.reduce(
    (totals, item) => ({
      count: totals.count + item.quantity,
      price: totals.price + getCartItemTotal(item),
    }),
    { count: 0, price: 0 },
  )
}

function mergeItem(items: CartItem[], incomingItem: CartItem) {
  const existing = items.find((item) => isSameItem(item, incomingItem))
  if (!existing) return [...items, incomingItem]
  return items.map((item) =>
    isSameItem(item, incomingItem)
      ? {
          ...item,
          ...incomingItem,
          quantity: item.quantity + incomingItem.quantity,
        }
      : item,
  )
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      ownerUserId: null,
      addItem: (item) => set((state) => ({ items: mergeItem(state.items, item) })),
      addItems: (incomingItems) =>
        set((state) => ({
          items: incomingItems.reduce(mergeItem, state.items),
        })),
      removeItem: (item) =>
        set((state) => {
          const existing = state.items.find((current) => isSameItem(current, item))
          if (!existing) return state
          if (existing.quantity <= 1) {
            return {
              items: state.items.filter((current) => !isSameItem(current, item)),
            }
          }
          return {
            items: state.items.map((current) =>
              isSameItem(current, item) ? { ...current, quantity: current.quantity - 1 } : current,
            ),
          }
        }),
      deleteItem: (item) =>
        set((state) => ({
          items: state.items.filter((current) => !isSameItem(current, item)),
        })),
      clearCart: () => set((state) => ({ items: [], ownerUserId: state.ownerUserId })),
      replaceItems: (items, ownerUserId) => set({ items, ownerUserId }),
    }),
    {
      name: 'food-delivery-cart',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        items: state.items,
        ownerUserId: state.ownerUserId,
      }),
    },
  ),
)
