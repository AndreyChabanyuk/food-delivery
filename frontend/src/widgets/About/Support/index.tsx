"use client"
import {data} from './support-benefits/model/data'
import Heading from "@/shared/ui/Heading";
import SupportCard from "./support-benefits/SupportCard";
import { motion } from 'motion/react';

export function Support() {
  return (
    <section>
      <motion.div className="mb-10" initial={{opacity: 0, y: 30}} whileInView={{opacity: 1, y: 0}} transition={{duration: 0.6, ease: "easeOut"}} viewport={{once: true}}>
        <Heading level="h2" className="text-3xl mb-3">Мы рядом, когда это нужно</Heading>
        <p className="text-littleGrey text-xl">Выберите удобный способ связи с нашей командой. <br/> Мы ответим как можно быстрее.</p>
      </motion.div>
      <motion.div className="flex justify-between gap-5" initial="hidden" whileInView="visible" viewport={{once: true}} variants={{hidden: {}, visible: {transition: {staggerChildren: 0.15}}}}>
        {data.map((item) => (
          <motion.div key={item.title} variants={{hidden: {opacity: 0, y: 40}, visible: {opacity: 1, y: 0, transition: {duration: 0.5, ease: "easeOut"}}}}>
						<SupportCard {...item}/> 
            </motion.div>
					))}
      </motion.div>
    </section>
  );
}