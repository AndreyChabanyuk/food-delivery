import { create } from 'zustand'


type CartItem = {
    variantId: string
    quantity: number
    modifiers: string[]
}

type CartStore = {
    items: CartItem[]

    addItem: (item: CartItem) => void
    removeItem: (variantId: string, modifiers: string[]) => void
    clearCart: () => void
}

function isSameItem(a: CartItem, b: CartItem) {
    return (
        a.variantId === b.variantId && JSON.stringify(a. modifiers.sort()) === JSON.stringify(b.modifiers.sort())/* Остановился на cart.store.ts заполнении */
    )
}

export const useCartStore = create<CartStore>((set) => ({
    items: [],
    addItem: (item) => 
        set((state) => {
            const existing = state.items.find((i) => isSameItem(i, item))
            if(existing) {
                return {
                    items: state.items.map((i) => isSameItem(i, item) ? {...i, quantity: i.quantity + item.quantity} : i),
                }
            }
            return {items: [...state.items, item]}
        }),
        removeItem: (variantId, modifiers) => 
            set((state) => ({
                items: state.items.filter(
                    (i) => 
                        !(
                            i.variantId === variantId && 
                            JSON.stringify(i.modifiers.sort()) === 
                                JSON.stringify(modifiers.sort())
                            )
                        )
                })),
            clearCart: () => set({ items: []})
}))