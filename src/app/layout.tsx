import type { Metadata } from "next";
import "./globals.css";
import { Providers } from './providers';
import { Poppins } from 'next/font/google';
import TopBar from '@/widgets/topbar/TopBar'
import Header from '@/widgets/header/Header'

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
			<body className={`${poppins.className} antialiased'`}>
				<TopBar />
				<main className='pt-25.75 pl-6 pr-6'>
					<Header />
					<Providers>{children}</Providers>
				</main>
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
