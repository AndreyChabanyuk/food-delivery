import LogoIcon from '@/shared/ui/icons/LogoIcon'

type Props = {
    className?: string
}


export default function HeroCard({className}: Props){
    return (
			<section className={`bg-white w-88.5 rounded-2xl p-4 max-[1291px]:w-60! ${className}`}>
				<div className='flex items-start justify-between mb-3 '>
					<LogoIcon className='pt-1' width={58} height={15} />
					<p className='text-littleGrey text-[12px]'>now</p>
				</div>
				<div className="font-semibold text-black text-[12px]">
					Мы получили ваш заказ!
					<p className="text-littleGrey font-extrabold">Ждите когда ресторан начнет готовить ваш заказ!</p>
				</div>
			</section>
		)
}