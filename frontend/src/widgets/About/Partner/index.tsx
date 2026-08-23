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
				className='flex justify-between'>
					<div className='flex-[50%]'>
						<Heading
							level='h1'
							className='text-4xl font-semibold mb-10 leading-tight'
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
					<div className='flex-[50%]'>
						<Image src='/images/about/partner/Partners.png' alt='Партнеры' width={552} height={300} />
					</div>
				</motion.div>

				<motion.div className="flex gap-3 mt-3" initial="hidden" whileInView="visible" viewport={{once: true}} variants={{hidden: {}, visible: {transition: {staggerChildren: 0.15}}}}>
					{data.map((item) => (
						<motion.div key={item.title} variants={{hidden: {opacity: 0, y: 40}, visible: {opacity: 1, y: 0, transition: {duration: 0.5, ease: "easeOut"}}}}>
						<PartnerBenefitCard  key={item.title} {...item}/> 
						</motion.div>
					))}
					
				</motion.div>
			</section>
      		<ModalWindow className='bg-secondBackground p-7 border rounded-3xl w-137.5 lg:max-w-2xl xl:max-w-3xl max-h-[75vh] overflow-y-auto' open={isOpen}>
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