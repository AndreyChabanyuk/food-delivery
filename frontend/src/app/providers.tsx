'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactNode, useEffect, useState } from 'react'
import { useDeliveryAddressStore } from '@/features/location/store/location.store'
import { useCartStore } from '@/features/cart/store/cart.store'
import { CartPersistence } from '@/features/cart/api/CartPersistence'

export function Providers({ children }: {children: ReactNode}) {
	const [queryClient] = useState(() => new QueryClient())
	const [storesHydrated, setStoresHydrated] = useState(false)
	useEffect(() => {
		void Promise.all([
			useDeliveryAddressStore.persist.rehydrate(),
			useCartStore.persist.rehydrate(),
		]).then(() => setStoresHydrated(true))
	}, [])
	return (
		<QueryClientProvider client={queryClient}>
			{storesHydrated && <><CartPersistence />{children}</>}
		</QueryClientProvider>
	)
}
