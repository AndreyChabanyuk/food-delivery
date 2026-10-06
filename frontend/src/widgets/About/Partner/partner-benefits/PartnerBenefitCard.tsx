'use client'
import Heading from "@/shared/ui/Heading";
import Image from "next/image";


type PartnerBenefitCardProps = {
  title: string
  description: string
  image: string
};



export default function PartnerBenefitCard({
  title,
  description,
  image
}: PartnerBenefitCardProps) 
    

{
    
  return (
          <div className="flex h-full min-w-0 gap-3 rounded-2xl bg-darkerBackground p-4 sm:p-5">
            <Image src={image} alt={title} width={100} height={20} className="h-auto w-14 shrink-0 object-contain sm:w-20" />
            <div className="min-w-0">
              <Heading level="h2" className="mb-2 text-lg sm:text-xl">{title}</Heading>
              <p className="text-[14px]">{description}</p>
            </div>
          </div>
  );
}
