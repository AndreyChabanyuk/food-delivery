import Heading from "./Heading";
import Image from 'next/image'

type SuccessWindowProps = {
  label: string,
  className?: string
  imgUrl?: string
}

export default function SuccessWindow({label,className,imgUrl}: SuccessWindowProps) {
    return (
        <div className={`${className} flex flex-col justify-between items-center h-[200px]`}>
            <Heading level="h1">{label}</Heading>
            {imgUrl && <Image src={imgUrl} alt="Успешно" width="120" height="200"/>}
        </div>
    )
}