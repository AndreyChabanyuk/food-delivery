'use client'

import Button from '@/shared/ui/Button'
import Heading from '@/shared/ui/Heading'
import Input from '@/shared/ui/Input'
import Image from 'next/image'
import HeroCard from './HeroCard'
import NumberTwoIcon from '@/shared/ui/icons/NumberTwoIcon'
import NumberOneIcon from '@/shared/ui/icons/NumberOneIcon'
import NumberThreeIcon from '@/shared/ui/icons/NumberThreeIcon'

export default function HeroBanner() {
	return (
		<section className='layout-container w-100% h-157 bg-secondBackground  text-white relative flex flex-col justify-center pl-15 '>
			<div className='flex w-1/2 flex-col justify-center pl-15 '>
				<div className='mb-15'>
					<p className='pb-6'>
						Заказывайте еду из ресторанов, еду на вынос и продукты.
					</p>
					<Heading level='h1' className='text-6xl font-bold'>
						Попробуй для себя,
						<br />
						<p className='text-secondary mt-5'>Быстро, доступно и свежо!</p>
					</Heading>
				</div>

				<div>
					<p className='mb-8'>
						Введите почтовый индекс, чтобы узнать, что мы доставляем.
					</p>
					<div className='relative w-[467px]'>
						<Input
							type='text'
							placeholder='e.g. EC4R 3TE'
							className='h-[57px] w-full rounded-full bg-white pr-[160px] pl-4 text-black'
						/>

						<Button className='absolute right-0 top-0 h-[57px] w-[140px] rounded-full bg-secondary'>
							Поиск
						</Button>
					</div>
				</div>
			</div>
			<div>
				<Image
					src='/ImageHeroBanner2.png'
					width={805}
					height={500}
					className='absolute left-140 bottom-0 z-10'
					alt=''
				/>
				<Image
					src='/ImageHeroBanner.png'
					width={465}
					height={541}
					className='absolute left-230 bottom-0 z-15'
					alt=''
				/>
				<Image
					src='/OrangeBlock.png'
					width={626}
					height={565}
					className='absolute right-0 bottom-0 z-10'
					alt=''
				/>
				<div className='absolute right-35 top-35 z-20'>
					<NumberOneIcon className='absolute -top-13 right-5' />
					<HeroCard />
				</div>
				<div className='absolute right-25 top-75 z-20'>
					<NumberTwoIcon className='absolute -top-13 right-5' />
					<HeroCard />
				</div>
				<div className='absolute right-30 top-115 z-20'>
					<NumberThreeIcon className='absolute -top-13 right-5' />
					<HeroCard />
				</div>
			</div>
		</section>
	)
}
