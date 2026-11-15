"use client";
import { useState } from 'react'
import Button from '@/shared/ui/Button'
import LocationIcon from '@/shared/ui/icons/LocationIcon'
import { useDeliveryAddressStore } from '../store/location.store'
import DeliveryAddressModal from './DeliveryAddressModal'

type Props = {
  className?: string;
};

export default function LocationPicker({ className }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const address = useDeliveryAddressStore((state) => state.address)
  const setAddress = useDeliveryAddressStore((state) => state.setAddress)
  const shortAddress = address
    ? [address.city, [address.street, address.house].filter(Boolean).join(' ')].filter(Boolean).join(', ')
    : 'Укажите адрес доставки'

  return (
    <section className={`flex min-w-0 items-center ${className}`}>
      <Button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`Адрес доставки: ${shortAddress}`}
        className="flex min-w-0 max-w-full cursor-pointer items-center overflow-hidden"
        variant="zero"
      >
        <LocationIcon className="shrink-0" />
        <p className="ml-5 mr-2 min-w-0 max-w-[32rem] truncate font-semibold max-[1150px]:ml-3 max-[1150px]:max-w-full max-[640px]:hidden">
          {shortAddress}
        </p>
      </Button>
      {isOpen && (
        <DeliveryAddressModal
          initialAddress={address}
          onClose={() => setIsOpen(false)}
          onConfirm={(nextAddress) => {
            setAddress(nextAddress)
            setIsOpen(false)
          }}
        />
      )}
    </section>
  );
}
