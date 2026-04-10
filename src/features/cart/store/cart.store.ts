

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
        a.variantId === b.variantId && JSON.stringify(a. modifiers.sort())/* Остановился на cart.store.ts заполнении */
    )
}