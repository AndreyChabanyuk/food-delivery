"use client"

import  {VisaIcon}  from '@/shared/ui/icons/HowWork/PaymentsIcons/VisaIcon'
import { MirIcon } from '@/shared/ui/icons/HowWork/PaymentsIcons/MirIcon'
import { SberPayIcon } from '@/shared/ui/icons/HowWork/PaymentsIcons/SberPayIcon'
import { MasterCardIcon } from '@/shared/ui/icons/HowWork/PaymentsIcons/MasterCardIcon'


const icons = [VisaIcon, MirIcon, SberPayIcon, MasterCardIcon]


export function PaymentMethods() {
  return (
		<section className="w-full">
			<div className="mx-auto w-full max-w-3xl text-center">
				<p className="mb-5">
					Мы поддерживаем различные удобные и безопасные способы оплаты для
					вашего комфорта!
				</p>
				<div className='flex flex-wrap justify-center gap-3 sm:gap-5'>
					{icons.map((Icon, index) => (
						<div
							key={index}
							className='flex w-24 justify-center rounded-2xl bg-secondGrey sm:w-32.5'
						>
							<Icon className='w-16 sm:w-20' />
						</div>
					))}
				</div>
			</div>
		</section>
	)
}
