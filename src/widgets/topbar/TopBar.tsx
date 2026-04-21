'use client'
import discountStarIcon from '@/shared/assets/icons/discrount-star.png'
import Image from 'next/image'
export default function TopBar() {
	return (
		<section className='p-6 flex'>
			<div className='flex'>
				<Image className="mr-12" src={discountStarIcon} alt='Скидка' />
				Get 5% Off your first order,<p className="underline">Promo: ORDER5</p>
			</div>
			<div>location</div>
			<div>cart</div>
		</section>
	)
}
