import type { Metadata } from "next";
import "./globals.css";
import { Poppins } from 'next/font/google';
import { AppChrome } from './AppChrome';
import { getPublicSiteUrl } from '@/shared/api/catalog.server';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['200', '300', '400', '500', '600', '700'],
})

export const metadata: Metadata = {
  metadataBase: getPublicSiteUrl() ?? undefined,
  title: {
    default: "Food Delivery — доставка еды из ресторанов",
    template: "%s | Food Delivery",
  },
  description: "Выбирайте рестораны и блюда, собирайте заказ и оформляйте доставку через Food Delivery.",
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: "Food Delivery",
    title: "Food Delivery — доставка еды из ресторанов",
    description: "Выбирайте рестораны и блюда, собирайте заказ и оформляйте доставку через Food Delivery.",
    url: "/",
  },
  twitter: {
    card: "summary",
    title: "Food Delivery — доставка еды из ресторанов",
    description: "Выбирайте рестораны и блюда, собирайте заказ и оформляйте доставку через Food Delivery.",
  },
};

export default function RootLayout({
  children,
  overlay,
}: Readonly<{
  children: React.ReactNode;
  overlay: React.ReactNode;
}>) {
  return (
		<html lang='ru'>
			<body className={`${poppins.className} antialiased'`}>
				<AppChrome overlay={overlay}>{children}</AppChrome>
			</body>
		</html>
	)
}


/* 
app/page.tsx
   ↓
features/useRestaurants
   ↓
shared/api
   ↓
fetch
   ↓
api route
   ↓
prisma


*/
