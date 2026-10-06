"use client"

import { CardHowWork } from './CardHowWork'
import { howWorkItems } from './model/data'

export function HowWork() {

  return (
		<section>
			<div className='grid grid-cols-1 gap-4 min-[1024px]:grid-cols-2 min-[1400px]:grid-cols-3'>
				<CardHowWork items={howWorkItems} />
			</div>
			<p className="text-center mt-7.75">
				Заказ.ru упрощает процесс заказа еды. Просмотрите наше разнообразное
				меню, выберите любимые блюда и перейдите к оформлению заказа. Ваш
				вкусный обед будет доставлен к вашей двери в кратчайшие сроки!
			</p>
		</section>
	)
}
