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
          <div className="flex gap-3 h-37.5 rounded-2xl p-5 bg-darkerBackground">
            <Image src={image} alt={title} width={100} height={20} />
            <div>
              <Heading level="h2" className="mb-2 text-xl ">{title}</Heading>
              <p className="text-[14px]">{description}</p>
            </div>
          </div>
  );
}
