'use client'

import Heading from '@/shared/ui/Heading'
import { Menu } from '@/shared/ui/Menu'
import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { Faq } from '@/widgets/About/Faq'
import { WhoWeAre } from './WhoWeAre'
import {Partner} from './Partner'
import { Support } from './Support'





export function About() {
	const searchParams = useSearchParams()

	const activeTab = searchParams.get('tab') || 'how_work'
	
	useEffect(() => {
		const tab = searchParams.get('tab')
		console.log(document.getElementById('how-it-works'))
		if (tab) {
			setTimeout(() => {
				window.scrollTo({
					top: document.getElementById('how-it-works')?.offsetTop ?? 0,
					behavior: 'smooth',
				})
			}, 300)
		}
	}, [])
	const navLinks = [
		{
			id: 'faq',
			href: '/?section=faq',
			label: 'Частые вопросы',
			subsection: [
				{
					id: 'how_work',
					href: '/?section=faq&tab=how_work',
					label: 'Как данный сервис работает?',
				},
				{
					id: 'methods_pay',
					href: '/?section=faq&tab=methods_pay',
					label: 'Какие методы оплаты приняты?',
				},
				{
					id: 'track_order',
					href: '/?section=faq&tab=track_order',
					label: 'Могу ли я отследить заказ?',
				},
				{
					id: 'discounts',
					href: '/?section=faq&tab=discounts',
					label: 'Есть ли какие либо скидки или доступные акции?',
				},
				{
					id: 'area_work',
					href: '/?section=faq&tab=area_work',
					label: 'Работает ли сервис в моем регионе?',
				},
			],
		},
		{
			id: 'about',
			href: '/?section=about',
			label: 'Кто мы',
		},
		{
			id: 'partners',
			href: '/?section=partners',
			label: 'Программа партнеров',
		},
		{
			id: 'support',
			href: '/?section=support',
			label: 'Помощь и поддержка',
		},
	] as const

	type ActiveSection = typeof navLinks[number]['id']
	const section = searchParams.get("section")
	const activeSection: ActiveSection = navLinks.some(item => item.id === section) ? (section as ActiveSection) : 'faq'
    
	const currentSection = navLinks.find(item =>
		item.href.includes(`section=${activeSection}`),
	)

	const sections: Record<ActiveSection, React.ReactNode> = {
		faq: (
			<Faq section={currentSection} activeTab={activeTab} />
		),
		about: <WhoWeAre/>,
		partners: <Partner />,
		support: <Support/>
	}


	return (
		<section id='how-it-works' className='bg-secondGrey/30 p-15'>
			<div className='flex mb-15.75'>
				<Heading level='h2' className='text-3xl font-bold mb-4'>
					Узнай о нас больше!
				</Heading>
				<Menu items={navLinks} variant='third' activeValue={activeSection} />
			</div>
			<section className='bg-policyBackground text-white pt-19.5 pr-9 pb-12 pl-18 flex min-h-148 justify-between gap-10'>
				{sections[activeSection]}
			</section>
		</section>
	)
}
