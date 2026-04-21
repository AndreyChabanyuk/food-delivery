import type { Metadata } from "next";
import "./globals.css";
import { Providers } from './providers';
import { CartSidebar } from '@/features/cart/components/CardSidebar';
import { Poppins } from 'next/font/google';
import TopBar from '@/widgets/topbar/TopBar'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['200', '300', '400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: "Food Delivery",
  description: "Удобная и быстрая доставка еды с разных ресторанов",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
		<html lang='ru'>
			<body
				className={`${poppins.className} antialiased`}
			>
        <TopBar />
				<Providers>{children}</Providers>
        <CartSidebar/>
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
