"use client"

import  {VisaIcon}  from '@/shared/ui/icons/HowWork/PaymentsIcons/VisaIcon'
import { MirIcon } from '@/shared/ui/icons/HowWork/PaymentsIcons/MirIcon'
import { SberPayIcon } from '@/shared/ui/icons/HowWork/PaymentsIcons/SberPayIcon'
import { MasterCardIcon } from '@/shared/ui/icons/HowWork/PaymentsIcons/MasterCardIcon'


const icons = [VisaIcon, MirIcon, SberPayIcon, MasterCardIcon]


export function PaymentMethods() {
  return (
		<section>
			<div>
				<p className="mb-5">
					Мы поддерживаем различные удобные и безопасные способы оплаты для
					вашего комфорта!
				</p>
				<div className='flex gap-5 justify-center'>
					{icons.map((Icon, index) => (
						<div
							key={index}
							className='w-32.5 rounded-2xl bg-secondGrey flex justify-center'
						>
							<Icon className='w-20' />
						</div>
					))}
				</div>
			</div>
		</section>
	)
}