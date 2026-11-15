'use client'

import { useEffect } from 'react'
import { cartApi, type CartLine, type CartLineInput } from '@/shared/api/cart'
import { useCurrentUser } from '@/features/auth/api/useCurrentUser'
import { useCartStore, type CartItem } from '../store/cart.store'

function toInput(items: CartItem[]): CartLineInput[] {
  return items.map(({ variantId, quantity, modifiers }) => ({ variantId, quantity, modifiers }))
}

function toCartItems(items: CartLine[]): CartItem[] {
  return items.map(({ variantId, quantity, modifiers, price, name, variantName, image }) => ({
    variantId,
    quantity,
    modifiers,
    price,
    name,
    variantName,
    image,
  }))
}

function getLineKey(item: CartItem) {
  return JSON.stringify([item.variantId, [...item.modifiers].sort()])
}

function preserveGuestEdits(
  accountItems: CartItem[],
  initialGuestItems: CartItem[],
  currentItems: CartItem[],
) {
  const quantities = (items: CartItem[]) => new Map(items.map((item) => [getLineKey(item), item]))
  const initialByKey = quantities(initialGuestItems)
  const currentByKey = quantities(currentItems)
  const merged = new Map(accountItems.map((item) => [getLineKey(item), item]))
  const allKeys = new Set([...initialByKey.keys(), ...currentByKey.keys()])

  for (const key of allKeys) {
    const initialQuantity = initialByKey.get(key)?.quantity ?? 0
    const currentItem = currentByKey.get(key)
    const difference = (currentItem?.quantity ?? 0) - initialQuantity
    if (difference === 0) continue

    const accountItem = merged.get(key)
    const quantity = (accountItem?.quantity ?? 0) + difference
    if (quantity <= 0) {
      merged.delete(key)
    } else {
      merged.set(key, {
        ...(accountItem ?? currentItem!),
        ...(currentItem ?? {}),
        quantity,
      })
    }
  }
  return [...merged.values()]
}

export function CartPersistence() {
  const { data: user, isFetched } = useCurrentUser()
  const userId = user?.id

  useEffect(() => {
    if (!isFetched) return
    const state = useCartStore.getState()

    if (!userId) {
      if (state.ownerUserId) state.replaceItems([], null)
      return
    }

    let active = true
    let saveTimer: ReturnType<typeof setTimeout> | undefined
    let saveQueue = Promise.resolve()
    let unsubscribe: (() => void) | undefined

    const isMergingGuestCart = state.ownerUserId === null
    const initialGuestItems = state.items
    const loadCart = state.ownerUserId === userId
      ? cartApi.get()
      : isMergingGuestCart
        ? cartApi.merge(toInput(state.items))
        : cartApi.get()

    void loadCart.then((items) => {
      if (!active) return
      const currentItems = useCartStore.getState().items
      const accountItems = toCartItems(items)
      const mergedItems = isMergingGuestCart
        ? preserveGuestEdits(accountItems, initialGuestItems, currentItems)
        : accountItems
      useCartStore.getState().replaceItems(mergedItems, userId)

      unsubscribe = useCartStore.subscribe((nextState, previousState) => {
        if (nextState.items === previousState.items || nextState.ownerUserId !== userId) return
        if (saveTimer) clearTimeout(saveTimer)
        saveTimer = setTimeout(() => {
          const snapshot = toInput(useCartStore.getState().items)
          saveQueue = saveQueue
            .catch(() => undefined)
            .then(() => cartApi.replace(snapshot))
            .then((canonicalItems) => {
              if (active && useCartStore.getState().ownerUserId === userId) {
                const currentItems = useCartStore.getState().items
                const currentInput = JSON.stringify(toInput(currentItems))
                if (currentInput === JSON.stringify(snapshot)) {
                  useCartStore.getState().replaceItems(toCartItems(canonicalItems), userId)
                }
              }
            })
            .catch((error: unknown) => console.error('Не удалось сохранить корзину в аккаунте', error))
        }, 250)
      })

      if (isMergingGuestCart && currentItems !== initialGuestItems) {
        if (saveTimer) clearTimeout(saveTimer)
        saveTimer = setTimeout(() => {
          const snapshot = toInput(useCartStore.getState().items)
          saveQueue = saveQueue
            .catch(() => undefined)
            .then(() => cartApi.replace(snapshot))
            .then((canonicalItems) => {
              if (active && useCartStore.getState().ownerUserId === userId) {
                useCartStore.getState().replaceItems(toCartItems(canonicalItems), userId)
              }
            })
            .catch((error: unknown) => console.error('Не удалось сохранить корзину в аккаунте', error))
        }, 0)
      }

    }).catch((error: unknown) => {
      console.error('Не удалось загрузить корзину аккаунта', error)
    })

    return () => {
      active = false
      if (saveTimer) clearTimeout(saveTimer)
      unsubscribe?.()
    }
  }, [isFetched, userId])

  return null
}
