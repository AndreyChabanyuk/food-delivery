"use client"
import Image from 'next/image';
import WhoWeAreImg from "../assets/WhoweareImg.jpg"
import Link from 'next/link'
import { motion } from "motion/react"

export function WhoWeAre() {
  return (
		<section>
			<motion.div
				className='text-center'
				initial={{ opacity: 0, y: 40 }}
				whileInView={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.6, ease: 'easeOut' }}
				viewport={{ once: true }}
			>
				<p className='text-xl'>
					Мы объединяем пользователей, рестораны и курьеров в одном удобном
					сервисе. Быстрое оформление заказа, отслеживание доставки в реальном
					времени и сотни любимых блюд рядом с вами.
				</p>
				<br />
				<p className='text-xl'>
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
				className='flex justify-center'
			>
				<Image src={WhoWeAreImg} alt='Кто мы' width={502} height={300} />
			</motion.div>
		</section>
	)
}