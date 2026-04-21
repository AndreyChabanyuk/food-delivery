'use client'

import { useCartStore } from '../store/cart.store'

export function CartSidebar() {
    const items = useCartStore((s) => s.items)
    const removeItem = useCartStore((s) => s.removeItem)

    const total = items.reduce((sum, item) => sum + item.quantity * 100, 0)


    return (
        <div className="fixed right-0 top-0 w-80  bg-white text-black p-4 shadow-lg">
            <h2 className="text-xl font-bold mb-4">Cart</h2>

            {items.length === 0 && <div>Cart is empty</div>}

            {items.map((item, index) => (
                <div key={index} className='mb-3 border-b pb-2'>
                    <div>Variant: {item.variantId}</div>
                    <div>Qty: {item.quantity}</div>

                    <button
                        onClick={() => removeItem(item.variantId, item.modifiers)}
                        className="text-red-500 text-sm"
                    >
                        Удалить
                    </button>
                </div>
            ))}
            <div className="mt-4 font-bold">Total: {total}</div>
        </div>
    )
}