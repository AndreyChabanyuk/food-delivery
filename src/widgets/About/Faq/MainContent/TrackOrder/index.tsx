'use client'

import TrackOrderIcons from '@/shared/ui/icons/HowWork/TrackOrderIcons'

export function TrackOrder() {
	return (
		<section>
			<div>
				<p className='mb-5'>
					Да! После оформления заказа вы получите трек-номер, с помощью которого
					сможете отслеживать статус доставки в реальном времени.
				</p>
				<div className='flex justify-center'>
					<TrackOrderIcons className='w-52.5 h-52.5' />
				</div>
			</div>
		</section>
	)
}
