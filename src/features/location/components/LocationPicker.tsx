'use client'
import Button from '@/shared/ui/Button'
import LocationIcon from '@/shared/ui/icons/LocationIcon'
export default function LocationPicker() {
	return (
		<section className='flex justify-between items-center mr-5'>
			<LocationIcon />
			<p className="font-semibold ml-5 mr-2">
				Regent Street, <span className="underline">A4</span>, A4201, London
			</p>
			<Button className="text-secondary hover:underline ">Change Location</Button>
		</section>
	)
}
