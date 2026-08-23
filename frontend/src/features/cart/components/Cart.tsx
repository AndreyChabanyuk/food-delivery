'use client'

import { useEffect, useState } from 'react'
import { useCartStore } from '../store/cart.store'
import CartBasketIcon from '@/shared/ui/icons/CartBasketIcon'

export function Cart() {
    const items = useCartStore((s) => s.items)
    const removeItem = useCartStore((s) => s.removeItem)
	const clearCart = useCartStore((s) => s.clearCart)
	const addItem = useCartStore(s => s.addItem)
    const totalItem = items.reduce((sum, item) => sum + item.quantity , 0)
	const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
	useEffect(() => {
		console.log(items.length)
		if(items.length < 1){
			setIsOpen(false)
		}
	}, [items])

	/* Анимация корзины */

	const [isOpen, setIsOpen] = useState(false)
	const openCart = () => {
		if(items.length > 0) {
			setIsOpen(prev => !prev)
		}
		
	}

    return (
			<section
				onClick={() => openCart()}
				className='bg-cartPrice shadow-lg text-white rounded-b-2xl cursor-pointer overflow-hidden transition-all duration-300  absolute top-0 right-6'
			>
				{/* <h2 className='text-xl font-bold border-r border-black  '>Cart</h2> */}

				<div className='flex'>
					<div className='p-4 border-r border-white'>
						<CartBasketIcon />
					</div>

					<div className='p-6 border-r border-white font-bold'>
						Количество: {totalItem}
					</div>
					<div className='p-6 border-r border-white font-bold'>
						Сумма: {totalPrice}р.
					</div>
				</div>
				<div
					className={`transition-all duration-300 ${
						isOpen ? 'max-h-125 opacity-100' : 'max-h-0 opacity-0'
					} overflow-hidden`}
				>
					<div className='p-4 bg-white text-black'>
						{items.map((item, index) => (
							<div
								key={index}
								className='flex justify-between items-center mb-3 border-b pb-2'
								onClick={e => e.stopPropagation()}
							>
								<div className='flex items-center'>
									<div className='bg-secondary mr-6.75 text-white w-10 h-10 rounded-3xl p-1 flex justify-center items-center'>
										{item.quantity}X
									</div>
									<div>
										<p className='text-cartPrice text-[20px] font-semibold '>{item.price}р.</p>
										<p>{item.variantId.slice(0, 10)}</p>
										<p>{item.modifiers}</p>
									</div>
								</div>

								<div className='flex items-center gap-2'>
									<button
										onClick={() =>
											removeItem({
												...item,
												quantity: 1,
											})
										}
										className='px-2 bg-red-500 text-white'
									>
										-
									</button>

									<div>{item.quantity}</div>

									<button
										onClick={() =>
											addItem({
												...item,
												quantity: 1,
											})
										}
										className='px-2 bg-green-500 text-white'
									>
										+
									</button>
								</div>
							</div>
						))}
					</div>
				</div>
				{/* {items.map((item, index) => (
					<div key={index} className='mb-3 border-b pb-2'>
					
						<div>Qty: {item.quantity}</div>

						<button
							onClick={() => removeItem(item.variantId, item.modifiers)}
							className='text-red-500 text-sm'
						>
							Удалить
						</button>
					</div>
				))} */}
			</section>
		)
}