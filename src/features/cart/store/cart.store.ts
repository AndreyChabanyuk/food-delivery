import { create } from 'zustand'


type CartItem = {
    variantId: string
    quantity: number
    modifiers: string[]
    price: number
}

type CartStore = {
	items: CartItem[]

	addItem: (item: CartItem) => void
	removeItem: (item: CartItem) => void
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
    removeItem: (item) => 
        set((state) => {
            const existing = state.items.find((i) => isSameItem(i, item))
            if(!existing) return state
            if(existing.quantity <= 1) {
                return {
                    items: state.items.filter((i) => !isSameItem(i, item))
                }
            }
            return { items: state.items.map((i) => isSameItem(i, item) ? {...i, quantity: i.quantity - 1} : i) }
        }),
            clearCart: () => set({ items: []})
}))