'use client'

import DiscountsIcon from '@/shared/ui/icons/HowWork/DiscountsIcon'

export function Discounts() {
	return (
		<section>
			<div>
				<p>
					Да, у нас регулярно проходят акции и специальные предложения. Следите
					за обновлениями в приложении и на нашем сайте!
				</p>
				<div className='flex justify-center '>
					<DiscountsIcon className='h-auto w-40 sm:w-52.5' />
				</div>
			</div>
		</section>
	)
}
