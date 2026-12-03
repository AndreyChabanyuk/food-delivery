"use client"

import { motion, useReducedMotion } from 'motion/react'
import { OPEN_CART_EVENT } from '@/features/cart/cart.events'

export function AreaWork() {
	const shouldReduceMotion = useReducedMotion()

	const openCart = () => {
		window.dispatchEvent(new Event(OPEN_CART_EVENT))
	}

  return (
    <section>
      <div className='flex flex-col items-center'>
        <p>
          Наш сервис доступен во многих городах и регионах. Введите ваш адрес при оформлении заказа,чтобы проверить доступность доставки.
        </p>
        <motion.button
          type='button'
          onClick={openCart}
          animate={shouldReduceMotion ? undefined : { y: [0, -4, 0] }}
          transition={{ duration: 2.4, ease: 'easeInOut', repeat: Infinity }}
          className='mt-8 cursor-pointer rounded-2xl bg-[#ff8500] px-8 py-4 text-xl font-bold text-white shadow-md transition-colors hover:bg-orange-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600'
        >
          Оформить заказ
        </motion.button>
      </div>
    </section>
  );
}
