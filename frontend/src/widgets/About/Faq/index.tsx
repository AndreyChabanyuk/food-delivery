"use client"

import { Menu } from '@/shared/ui/Menu'
import { HowWork } from './MainContent/HowWork'
import { PaymentMethods } from './MainContent/PaymentMethods'
import { TrackOrder } from './MainContent/TrackOrder'
import { Discounts } from './MainContent/Discounts'
import { AreaWork } from './MainContent/AreaWork'
import { WhoWeAre } from '../WhoWeAre'

type ActiveTab = 
	| "how_work"
	| "methods_pay"
	| "track_order"
	| "discounts"
	| "area_work"



type Props = {
	section?: {
		subsection?: {
			id: string
			href: string
			label: string
		}[]
		label: string
	}
	activeTab: ActiveTab
}
export function Faq({section, activeTab}: Props) {

  const components: Record<ActiveTab, React.ComponentType> = {
	how_work: HowWork,
	methods_pay: PaymentMethods,
	track_order: TrackOrder,
	discounts: Discounts,
	area_work: AreaWork
  }

  const Content = components[activeTab]

  
	return (
		<div className="flex min-w-0 flex-col gap-6 lg:flex-row lg:gap-10">
			<div className="w-full shrink-0 lg:flex lg:w-[350px] lg:items-center">
				{section?.subsection && (
					<Menu
						items={section.subsection}
						variant='subsection'
						activeValue={activeTab}
						className='w-full'
					/>
				)}
			</div>
			<div className="min-w-0 flex-1">{Content && <Content />}</div>
		</div>
	)
}
