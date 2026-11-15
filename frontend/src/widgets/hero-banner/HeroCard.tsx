import LogoIcon from '@/shared/ui/icons/LogoIcon'

type Props = {
    className?: string
    title: string
    description: string
}


export default function HeroCard({className, title, description}: Props){
    return (
			<section className={`bg-white w-88.5 rounded-2xl p-4 max-[1291px]:w-60! ${className}`}>
				<div className='flex items-start justify-between mb-3 '>
					<LogoIcon className='pt-1' width={58} height={15} />
					<p className='text-littleGrey text-[12px]'>now</p>
				</div>
				<div className="font-semibold text-black text-[12px]">
					<p>{title}</p>
					<p className="text-littleGrey font-extrabold">{description}</p>
				</div>
			</section>
		)
}
