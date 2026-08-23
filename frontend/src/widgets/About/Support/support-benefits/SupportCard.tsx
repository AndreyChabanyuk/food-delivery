import Heading from "@/shared/ui/Heading";
import { Icon } from "next/dist/lib/metadata/types/metadata-types";
import Image from 'next/image'
import Link from "next/link";
import { ComponentType } from "react";

type SupportCardProps = {
    image: string,
    title: string,
    description: string,
    action: string,
    className?: string
    icon?: ComponentType<{ color?: string }>
    iconColor?: string
}

export default function SupportCard({className, image, title, description, action, icon: Icon, iconColor}: SupportCardProps) {
    return(
        <div className="flex flex-col items-center bg-lightGrey text-black p-5 rounded-2xl">
            <Image src={image} width="80" height="80" alt="Обозначение"/>
            <Heading className="mb-3 text-2xl font-semibold" level="h3">{title}</Heading>
            <p className='text-center mb-10'>{description}</p>
            <Link href="#" className="text-secondary font-semibold flex gap-3 items-center">{action}{Icon && (<Icon color={iconColor}/>)}</Link>
        </div>
    )
}