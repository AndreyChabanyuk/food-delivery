'use client'
import discountStarIcon from '@/shared/assets/icons/discount-star.png'
import Image from 'next/image'
import LocationPicker from '@/features/location/components/LocationPicker'
import { Cart } from '@/features/cart/components/Cart'
export default function TopBar() {
	return (
		<section className='bg-[#F1F1F1] text-[14px] px-6 fixed z-100000 w-full border border-[#FAFAFA] rounded-b'>
			<div className=' flex justify-between text-[14px]'>
				<div className='flex items-center mr-30'>
					<Image className='mr-3' src={discountStarIcon} alt='Скидка' />
					Get 5% Off your first order,
					<p className='underline text-secondary font-bold'>Promo: ORDER5</p>
				</div>
				<LocationPicker />
				<div className='w-105 h-18.75'></div>
			</div>
			<Cart />
		</section>
	)
}
