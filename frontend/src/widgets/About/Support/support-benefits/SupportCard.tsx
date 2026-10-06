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
		<div className="flex h-full min-w-0 flex-col items-center rounded-2xl bg-lightGrey p-4 text-black sm:p-5">
            <Image src={image} width="80" height="80" alt="Обозначение"/>
			<Heading className="mb-3 text-center text-xl font-semibold sm:text-2xl" level="h3">{title}</Heading>
			<p className='mb-6 flex-1 text-center sm:mb-10'>{description}</p>
			<Link href="#" className="flex items-center gap-3 text-center font-semibold text-secondary">{action}{Icon && (<Icon color={iconColor}/>)}</Link>
        </div>
    )
}
