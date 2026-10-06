"use client"

import Button from '@/shared/ui/Button'
import Image from 'next/image'
import Heading from '@/shared/ui/Heading'
import ArrowRightIcon from '@/shared/ui/icons/ArrowRightIcon'
import { ModalWindow } from '@/shared/ui/ModalWindow'
import { useState } from 'react'
import { PartnerForm } from './partner-request/PartnerForm';
import CloseIcon from '@/shared/ui/icons/CloseIcon';
import SuccessWindow from '@/shared/ui/SuccessWindow';
import {data} from './partner-benefits/model/data'
import PartnerBenefitCard from './partner-benefits/PartnerBenefitCard';
import { motion } from 'motion/react';


export function Partner() {
  const [isOpen, setIsOpen] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSuccess = () => {
	setSuccess(true)

	setTimeout(() => {
		setSuccess(false)
		setIsOpen(false)
	}, 2000)
  }
 
  const toggleModal = (act: boolean) => {
    setIsOpen(act)
  }


  return (
		<>
			<section> 
				<motion.div initial={{opacity: 0, y: 30}} whileInView={{opacity: 1, y: 0}} transition={{duration: 0.6, ease: "easeOut"}} viewport={{once: true}}
				variants={{hidden: {opacity: 0, y: 40}, visible: {opacity: 1, y: 0, transition: {duration: 0.5, ease: "easeOut"}}}}
				className='flex min-w-0 flex-col gap-8 lg:flex-row lg:items-center'>
					<div className='min-w-0 w-full lg:flex-1'>
						<Heading
							level='h1'
							className='mb-6 text-3xl font-semibold leading-tight sm:mb-10 sm:text-4xl'
						>
							Работайте с нами и развивайте свой бизнес
						</Heading>
						<p className='mb-5'>
							Мы сотрудничаем с ресторанами и кафе, помогая им привлекать новых
							клиентов через платформу Food Delivery. Партнеры получают удобный
							инструмент для управления меню, заказами и аналитикой.
						</p>
						<Button onClick={() => toggleModal(true)} className='flex gap-3 cursor-pointer'>
							<span>Подать заявку</span>
							<ArrowRightIcon />
						</Button>
					</div>
					<div className='min-w-0 w-full lg:flex-1'>
						<Image src='/images/about/partner/Partners.png' alt='Партнеры' width={552} height={300} sizes="(min-width: 1024px) 50vw, calc(100vw - 64px)" className="mx-auto h-auto w-full max-w-[552px]" />
					</div>
				</motion.div>

				<motion.div className="mt-6 grid grid-cols-1 gap-3 min-[560px]:grid-cols-2 lg:grid-cols-3" initial="hidden" whileInView="visible" viewport={{once: true}} variants={{hidden: {}, visible: {transition: {staggerChildren: 0.15}}}}>
					{data.map((item) => (
						<motion.div key={item.title} variants={{hidden: {opacity: 0, y: 40}, visible: {opacity: 1, y: 0, transition: {duration: 0.5, ease: "easeOut"}}}}>
						<PartnerBenefitCard  key={item.title} {...item}/> 
						</motion.div>
					))}
					
				</motion.div>
			</section>
	      	<ModalWindow className='w-[calc(100vw-2rem)] max-w-137.5 overflow-y-auto rounded-3xl border bg-secondBackground p-5 sm:p-7 max-h-[75vh]' open={isOpen}>
        		{success ? (<SuccessWindow label="Ваша заявка успешно отправлена" imgUrl='/public/images/about/partner/SuccessDone.png'/>) : (<> <div className='flex justify-between items-center mb-5' >
					<Heading level="h2" className="text-3xl">Стать партнером</Heading>
					<Button onClick={() => toggleModal(false)} variant="icon">
						<CloseIcon className="w-8 h-8 cursor-pointer"/>
					</Button>
				</div>
        		<p className="mb-8 max-w-125 text-secondGrey">Заполните форму, и наш менеджер свяжется с вами в ближайшее время</p>
        		<PartnerForm onSuccess={handleSuccess}/> </> )}
      		</ModalWindow>
		</>
	)
}
