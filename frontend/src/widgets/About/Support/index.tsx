"use client"
import {data} from './support-benefits/model/data'
import Heading from "@/shared/ui/Heading";
import SupportCard from "./support-benefits/SupportCard";
import { motion } from 'motion/react';
import { useSupportStore } from '@/features/support/store/support.store';

export function Support() {
  const openSupport = useSupportStore((state) => state.open);
  return (
    <section>
      <motion.div className="mb-10" initial={{opacity: 0, y: 30}} whileInView={{opacity: 1, y: 0}} transition={{duration: 0.6, ease: "easeOut"}} viewport={{once: true}}>
				<Heading level="h2" className="mb-3 text-2xl sm:text-3xl">Мы рядом, когда это нужно</Heading>
				<p className="text-base text-littleGrey sm:text-xl">Выберите удобный способ связи с нашей командой. Мы ответим как можно быстрее.</p>
      </motion.div>
	      <motion.div className="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 min-[900px]:grid-cols-3 sm:gap-5" initial="hidden" whileInView="visible" viewport={{once: true}} variants={{hidden: {}, visible: {transition: {staggerChildren: 0.15}}}}>
        {data.map((item) => (
          <motion.div key={item.title} variants={{hidden: {opacity: 0, y: 40}, visible: {opacity: 1, y: 0, transition: {duration: 0.5, ease: "easeOut"}}}}>
						<SupportCard {...item} onClick={item.title === data[0].title ? openSupport : undefined}/>
            </motion.div>
					))}
      </motion.div>
    </section>
  );
}
