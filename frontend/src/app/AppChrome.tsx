'use client';

import { usePathname } from 'next/navigation';
import { ReactNode, useEffect } from 'react';
import { Providers } from './providers';
import Header from '@/widgets/header/Header';
import Footer from '@/widgets/footer';
import { SupportChatWidget } from '@/features/support/components/SupportChatWidget';

export function AppChrome({
	children,
	overlay,
}: {
	children: ReactNode;
	overlay: ReactNode;
}) {
	const pathname = usePathname();
	const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

	useEffect(() => {
		if (isAdminRoute) document.body.style.overflow = '';
	}, [isAdminRoute]);

	return (
		<Providers>
			{!isAdminRoute && <Header />}
			{isAdminRoute ? (
				<div className="min-h-screen p-0">
					{children}
					{overlay}
				</div>
			) : (
				<main className="mx-auto w-full max-w-[1920px] pt-[160.5px] pb-12.5 layout-container max-[700px]:pt-37.5 max-[482px]:pt-25">
					{children}
					{overlay}
				</main>
			)}
			{!isAdminRoute && <Footer />}
			{!isAdminRoute && <SupportChatWidget />}
		</Providers>
	);
}
