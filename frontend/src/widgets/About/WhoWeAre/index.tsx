"use client"
import Image from 'next/image';
import Link from 'next/link'
import { motion } from "motion/react"

export function WhoWeAre() {
  return (
		<section className="w-full">
			<motion.div
				className='mx-auto w-full max-w-3xl text-center'
				initial={{ opacity: 0, y: 40 }}
				whileInView={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.6, ease: 'easeOut' }}
				viewport={{ once: true }}
			>
				<p className='text-base leading-relaxed sm:text-xl'>
					Мы объединяем пользователей, рестораны и курьеров в одном удобном
					сервисе. Быстрое оформление заказа, отслеживание доставки в реальном
					времени и сотни любимых блюд рядом с вами.
				</p>
				<br />
				<p className='text-base leading-relaxed sm:text-xl'>
					Наша цель — сделать заказ еды максимально простым. Мы хотим, чтобы
					оформление заказа занимало меньше минуты, а доставка была понятной на
					каждом этапе.
				</p>
				<br />
				<Link className='flex items-center justify-center underline' href='/'>
					<motion.button
						whileHover={{ scale: 1.05 }}
						whileTap={{ scale: 0.95 }}
					>
						Смотри здесь рестораны
					</motion.button>
				</Link>
				<br />
			</motion.div>
			<motion.div
				animate={{ y: [0, -15, 0] }}
				transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
				className='flex w-full justify-center'
			>
				<Image src="/images/about/partner/WhoweareImg.jpg" alt='Кто мы' width={502} height={300} sizes="(min-width: 768px) 502px, calc(100vw - 64px)" className="h-auto w-full max-w-[502px] rounded-xl" />
			</motion.div>
		</section>
	)
}
