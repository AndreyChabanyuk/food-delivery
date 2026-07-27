"use client"

import Button from '@/shared/ui/Button'
import Image from 'next/image'
import Partners from '../assets/Partners.png'
import Heading from '@/shared/ui/Heading'
import ArrowRightIcon from '@/shared/ui/icons/ArrowRightIcon'
import { ModalWindow } from '@/shared/ui/ModalWindow'
import { useState } from 'react'

export function Partner() {
  const [isOpen, setIsOpen] = useState(false)
  
 
  const toggleModal = (act: boolean) => {
    setIsOpen(act)
  }


  return (
		<>
			<section>
				<div className='flex justify-between'>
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
						<Button onClick={() => toggleModal(true)} className='flex gap-3'>
							<span>Подать заявку</span>
							<ArrowRightIcon />
						</Button>
					</div>
					<div className='flex-[50%]'>
						<Image src={Partners} alt='Партнеры' width={552} height={300} />
					</div>
				</div>

				<div>
					<div>1</div>
					<div>2</div>
					<div>3</div>
				</div>
			</section>
      <ModalWindow open={isOpen}>
        <Heading level="h2" className="text-3xl">Стать партнером</Heading>
        <p>Заполните форму, и наш менеджер свяжется с вами в ближайшее время</p>
        
        <Button onClick={() => toggleModal(false)}>Закрыть окно</Button>
      </ModalWindow>
		</>
	)
}