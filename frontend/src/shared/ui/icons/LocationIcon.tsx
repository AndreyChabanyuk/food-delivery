import Image from 'next/image'
import Location from '@/shared/assets/icons/Location.svg'


export default function LocationIcon() {
	return <Image src={Location} alt="location" width={25} height={25}  />
}
