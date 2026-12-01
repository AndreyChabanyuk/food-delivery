'use client'

import { useEffect, useRef } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'

const cycleSeconds = 8
const cycleTimes = [0, 0.3, 0.64, 1]

export function TrackOrder() {
	const stageRef = useRef<HTMLDivElement>(null)
	const progress = useMotionValue(0)
	const stageWidth = useMotionValue(0)

	useEffect(() => {
		const stage = stageRef.current
		if (!stage) return

		const observer = new ResizeObserver(([entry]) => {
			stageWidth.set(entry.contentRect.width)
		})
		observer.observe(stage)
		stageWidth.set(stage.clientWidth)

		return () => observer.disconnect()
	}, [stageWidth])

	useEffect(() => {
		const controls = animate(progress, [0, 0.3, 0.64, 1], {
			duration: cycleSeconds,
			times: cycleTimes,
			ease: 'linear',
			repeat: Infinity,
		})

		return () => controls.stop()
	}, [progress])

	const courierX = useTransform([progress, stageWidth], ([currentProgress, width]) => {
		const travel = Number(currentProgress)
		const stage = Number(width)
		const midpoint = stage / 2 - 130

		if (travel <= 0.3) return -290 + ((midpoint + 290) * travel) / 0.3
		if (travel <= 0.64) return midpoint
		return midpoint + ((stage + 20 - midpoint) * (travel - 0.64)) / 0.36
	})
	const trackProgress = useTransform([courierX, stageWidth], ([x, width]) =>
		Math.max(0, Math.min(1, (Number(x) + 130) / Math.max(1, Number(width)))),
	)
	const wheelRotation = useTransform(progress, [0, 0.3, 0.64, 1], [0, 360, 360, 720])
	const waveOpacity = useTransform(progress, [0, 0.3, 0.31, 0.62, 0.64, 1], [0, 0, 1, 1, 0, 0])
	const waveRotation = useTransform(progress, [0, 0.3, 0.36, 0.43, 0.5, 0.57, 0.64, 1], [0, 0, -14, 14, -14, 14, 0, 0])

	return (
		<section>
			<p className='mb-5'>
				После оформления заказа вы получите трек-номер, чтобы следить за доставкой
				в реальном времени.
			</p>

			<div ref={stageRef} className='relative h-64 w-full overflow-hidden'>
				<svg
					className='absolute inset-0 h-full w-full'
					viewBox='0 0 1000 260'
					preserveAspectRatio='none'
					aria-hidden='true'
				>
					<path d='M 0 220 H 1000' fill='none' stroke='#d1d5db' strokeWidth='3' />
					<motion.path
						d='M 0 220 H 1000'
						fill='none'
						stroke='#ff8a00'
						strokeWidth='4'
						strokeLinecap='round'
						strokeDasharray='2 12'
						pathLength={trackProgress}
					/>
				</svg>

				<motion.div
					className='absolute left-0 h-[220px] w-[260px]'
					style={{ x: courierX, bottom: 'calc(15.3846% - 30px)' }}
					aria-hidden='true'
				>
					<svg className='h-full w-full' viewBox='0 0 260 220' fill='none'>
						<defs>
							<linearGradient id='courier-jacket' x1='106' y1='82' x2='161' y2='145' gradientUnits='userSpaceOnUse'>
								<stop stopColor='#ffad32' />
								<stop offset='1' stopColor='#f97316' />
							</linearGradient>
							<linearGradient id='courier-helmet' x1='107' y1='20' x2='157' y2='60' gradientUnits='userSpaceOnUse'>
								<stop stopColor='#ffc04a' />
								<stop offset='1' stopColor='#f27a0b' />
							</linearGradient>
							<linearGradient id='scooter-body' x1='146' y1='148' x2='224' y2='190' gradientUnits='userSpaceOnUse'>
								<stop stopColor='#ffad32' />
								<stop offset='1' stopColor='#ed6b0a' />
							</linearGradient>
							<linearGradient id='courier-skin' x1='118' y1='42' x2='156' y2='91' gradientUnits='userSpaceOnUse'>
								<stop stopColor='#ffe0bf' />
								<stop offset='1' stopColor='#eeb48d' />
							</linearGradient>
						</defs>

						{/* Rear and front wheels */}
						<motion.g
							style={{ transformBox: 'fill-box', transformOrigin: 'center', rotate: wheelRotation }}
						>
							<circle cx='48' cy='190' r='21' fill='#202638' stroke='#111827' strokeWidth='4' />
							<circle cx='48' cy='190' r='14' fill='#dbe1e9' stroke='#8993a3' strokeWidth='2' />
							<path d='M48 178 V202 M37 184 L59 196 M37 196 L59 184' stroke='#8993a3' strokeWidth='2' />
							<circle cx='48' cy='190' r='5' fill='#f58a13' stroke='#fff7ed' strokeWidth='2' />
						</motion.g>
						<motion.g
							style={{ transformBox: 'fill-box', transformOrigin: 'center', rotate: wheelRotation }}
						>
							<circle cx='211' cy='190' r='21' fill='#202638' stroke='#111827' strokeWidth='4' />
							<circle cx='211' cy='190' r='14' fill='#dbe1e9' stroke='#8993a3' strokeWidth='2' />
							<path d='M211 178 V202 M200 184 L222 196 M200 196 L222 184' stroke='#8993a3' strokeWidth='2' />
							<circle cx='211' cy='190' r='5' fill='#f58a13' stroke='#fff7ed' strokeWidth='2' />
						</motion.g>

						{/* Scooter chassis and rear fender */}
						<path d='M48 190 L181 190 L211 157' stroke='#354052' strokeWidth='7' strokeLinecap='round' strokeLinejoin='round' />
						<path d='M28 181 Q34 153 53 151 Q73 151 81 179' stroke='#30394a' strokeWidth='11' strokeLinecap='round' />
						<path d='M28 178 Q35 155 53 155 Q70 155 77 179' stroke='url(#scooter-body)' strokeWidth='7' strokeLinecap='round' />
						<path d='M57 178 Q66 166 82 166 H174 Q190 166 202 151 L215 155 L222 177 Q215 187 198 187 H72 Z' fill='url(#scooter-body)' stroke='#30394a' strokeWidth='4' strokeLinejoin='round' />
						<path d='M77 181 H174' stroke='#fff0d6' strokeWidth='3' strokeLinecap='round' />
						<path d='M174 146 Q195 142 203 157 L216 177 H180 L164 162 Z' fill='url(#scooter-body)' stroke='#30394a' strokeWidth='4' strokeLinejoin='round' />
						<path d='M206 153 L213 178' stroke='#aeb8c6' strokeWidth='5' strokeLinecap='round' />
						<path d='M197 143 L203 135' stroke='#354052' strokeWidth='6' strokeLinecap='round' />
						<path d='M193 134 H224' stroke='#202638' strokeWidth='7' strokeLinecap='round' />
						<path d='M194 131 H202 M216 131 H224' stroke='#f8fafc' strokeWidth='2' strokeLinecap='round' />
						<path d='M196 149 L204 149' stroke='#fff7ed' strokeWidth='5' strokeLinecap='round' />
						<path d='M73 158 Q76 145 91 145 H126 Q138 145 143 158' fill='#283044' stroke='#171d2b' strokeWidth='4' />
						<path d='M81 151 H127' stroke='#515b6d' strokeWidth='3' strokeLinecap='round' />
						<path d='M87 176 L95 187 M106 176 L111 187' stroke='#d95d08' strokeWidth='3' strokeLinecap='round' />

						{/* Delivery backpack */}
						<path d='M52 82 Q52 75 60 75 H107 Q114 75 114 83 V130 Q114 137 107 137 H60 Q52 137 52 130 Z' fill='url(#courier-jacket)' stroke='#30394a' strokeWidth='4' />
						<path d='M68 76 V70 Q68 65 74 65 H91 Q97 65 97 71 V76' stroke='#30394a' strokeWidth='4' strokeLinecap='round' />
						<path d='M59 86 H107' stroke='#ffd18b' strokeWidth='2' />
						<path d='M68 96 V119 M63 96 V103 Q63 109 68 109 Q73 109 73 103 V96 M83 96 L78 119 M84 119 L91 96' stroke='white' strokeWidth='3' strokeLinecap='round' strokeLinejoin='round' />
						<path d='M109 86 L116 109' stroke='#354052' strokeWidth='5' strokeLinecap='round' />

						{/* Seated legs and shoes */}
						<motion.g animate={{ y: [0, -1.5, -1.5, 0] }} transition={{ duration: cycleSeconds, times: cycleTimes, ease: 'linear', repeat: Infinity }}>
							<path d='M117 123 Q135 128 152 143 L174 157 Q178 163 171 169 L155 173 Q137 166 120 151 L100 139 Z' fill='#30384a' stroke='#171d2b' strokeWidth='4' strokeLinejoin='round' />
							<path d='M153 160 Q168 157 177 165 L170 180 Q163 183 150 178 L136 173 Z' fill='#202738' stroke='#171d2b' strokeWidth='4' strokeLinejoin='round' />
							<path d='M157 175 L180 173 Q188 174 190 181 L187 185 H149 Q144 183 148 179 Z' fill='#f8fafc' stroke='#30394a' strokeWidth='4' strokeLinejoin='round' />
							<path d='M158 178 L174 178 M163 174 L169 178' stroke='#c4ccd7' strokeWidth='2' strokeLinecap='round' />
						</motion.g>

						{/* Jacket and seated upper body */}
						<motion.g animate={{ y: [0, -1.5, -1.5, 0] }} transition={{ duration: cycleSeconds, times: cycleTimes, ease: 'linear', repeat: Infinity }}>
							<path d='M108 87 Q114 78 128 77 L145 81 Q159 86 165 101 L171 130 Q157 142 135 140 L106 128 L100 105 Z' fill='url(#courier-jacket)' stroke='#30394a' strokeWidth='4' strokeLinejoin='round' />
							<path d='M108 96 L139 104' stroke='#fff5e5' strokeWidth='7' strokeLinecap='round' />
							<path d='M111 91 L118 94' stroke='#fff5e5' strokeWidth='3' strokeLinecap='round' />
							<path d='M131 84 L135 133' stroke='#e76d0b' strokeWidth='2' />
							<path d='M145 87 Q154 99 155 110' stroke='#ffc46a' strokeWidth='2' fill='none' />
							<path d='M121 126 Q132 131 145 128' stroke='#d85f08' strokeWidth='2' fill='none' />
							{/* Arm reaching for the handlebar */}
							<path d='M151 99 Q165 103 179 119 L196 133' stroke='#30394a' strokeWidth='17' strokeLinecap='round' strokeLinejoin='round' />
							<path d='M151 99 Q165 103 179 119 L196 133' stroke='url(#courier-jacket)' strokeWidth='11' strokeLinecap='round' strokeLinejoin='round' />
							<path d='M190 129 Q198 126 202 133 Q205 139 199 143 Q193 145 189 139 Z' fill='#252b3b' stroke='#171d2b' strokeWidth='2' />
						</motion.g>

						{/* Resting free arm */}
						<motion.g
							animate={{ opacity: [1, 1, 0, 0, 1] }}
							transition={{ duration: cycleSeconds, times: [0, 0.28, 0.3, 0.64, 1], ease: 'linear', repeat: Infinity }}
						>
							<path d='M112 98 Q103 108 108 121 L121 137' stroke='#30394a' strokeWidth='17' strokeLinecap='round' strokeLinejoin='round' />
							<path d='M112 98 Q103 108 108 121 L121 137' stroke='url(#courier-jacket)' strokeWidth='11' strokeLinecap='round' strokeLinejoin='round' />
							<path d='M116 130 Q124 131 127 138 L122 145 Q115 145 112 139 Z' fill='#252b3b' stroke='#171d2b' strokeWidth='2' />
						</motion.g>

						{/* Neck, face and helmet */}
						<motion.g animate={{ y: [0, -1, -1, 0] }} transition={{ duration: cycleSeconds, times: cycleTimes, ease: 'linear', repeat: Infinity }}>
							<path d='M126 78 L126 91 Q134 96 143 90 L144 77 Z' fill='#d99a72' />
							{/* Helmet shell */}
							<path d='M105 56 Q99 42 107 28 Q116 14 135 16 Q153 17 161 32 Q165 40 161 49 L155 54 Q143 44 131 37 Q121 51 105 56 Z' fill='url(#courier-helmet)' stroke='#30394a' strokeWidth='3.5' strokeLinejoin='round' />
							<path d='M111 31 Q122 20 140 22 Q150 24 156 34' stroke='#ffd783' strokeWidth='2.5' strokeLinecap='round' />
							{/* Side-profile face traced from the reference: one visible eye, small nose and closed smile */}
							<path d='M120 51 Q121 42 130 39 Q140 36 148 43 Q152 47 152 53 L158 58 Q160 60 156 62 L152 63 Q153 67 150 71 Q146 78 138 79 Q129 78 124 72 Q120 66 120 58 Z' fill='url(#courier-skin)' stroke='#49372e' strokeWidth='1.7' strokeLinejoin='round' />
							<path d='M120 56 Q114 53 113 59 Q114 65 121 66' fill='#eeb48d' stroke='#49372e' strokeWidth='1.6' />
							{/* Short dark hair and the small fringe visible below the helmet */}
							<path d='M119 54 Q116 47 122 42 Q128 36 135 39 Q142 36 148 42 Q152 46 152 52 Q147 47 143 46 Q140 51 136 47 Q130 43 127 52 Q123 56 119 57 Z' fill='#493326' />
							<path d='M138 51 Q142 48 146 51 Q143 54 139 53 Z' fill='#fff8ed' />
							<ellipse cx='143' cy='51.5' rx='1.5' ry='2.1' fill='#292b31' />
							<path d='M139 47 Q143 45 147 48' stroke='#493326' strokeWidth='1.6' strokeLinecap='round' />
							{/* Small nose and restrained, closed smile */}
							<path d='M153 59 Q156 60 154 61' stroke='#bf805f' strokeWidth='1.2' strokeLinecap='round' />
							<path d='M149 67 Q152 68 154 66' stroke='#8e4d40' strokeWidth='1.5' strokeLinecap='round' />
							<path d='M131 73 Q137 77 143 75' stroke='#e8a77f' strokeWidth='1.2' strokeLinecap='round' />
							{/* Visor rim and helmet strap */}
							<path d='M105 56 Q121 53 132 38 Q145 45 160 51' stroke='#f8fafc' strokeWidth='3.5' strokeLinecap='round' />
							<path d='M109 55 Q110 71 122 80 L126 88' stroke='#30394a' strokeWidth='3' fill='none' strokeLinecap='round' />
							<circle cx='108' cy='55' r='4.5' fill='#dbe1e9' stroke='#30394a' strokeWidth='1.5' />
						</motion.g>

						{/* Raised arm and visible hand wave in front of the helmet */}
						<motion.g
							style={{ opacity: waveOpacity }}
						>
							<path d='M151 101 Q163 88 172 66' stroke='#30394a' strokeWidth='17' strokeLinecap='round' strokeLinejoin='round' />
							<path d='M151 101 Q163 88 172 66' stroke='url(#courier-jacket)' strokeWidth='11' strokeLinecap='round' strokeLinejoin='round' />
							<motion.g
								style={{ transformBox: 'fill-box', transformOrigin: 'center', rotate: waveRotation }}
							>
								<path d='M167 68 Q161 64 163 59 L166 53 Q168 50 171 53 L174 59 L175 50 Q176 46 180 47 Q183 48 182 53 L181 61 L186 54 Q189 51 192 54 Q194 57 190 61 L185 69 Q181 75 174 75 Q169 74 167 68 Z' fill='url(#courier-skin)' stroke='#49372e' strokeWidth='2.5' strokeLinejoin='round' />
							</motion.g>
						</motion.g>
					</svg>
				</motion.div>
			</div>
		</section>
	)
}
