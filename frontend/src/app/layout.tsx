import type { Metadata } from "next";
import "./globals.css";
import { Providers } from './providers';
import { Poppins } from 'next/font/google';
import Header from '@/widgets/header/Header'
import Footer from "@/widgets/footer";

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
  overlay,
}: Readonly<{
  children: React.ReactNode;
  overlay: React.ReactNode;
}>) {
  return (
		<html lang='ru'>
			<body className={`${poppins.className} antialiased'`}>
				<Header />
				<main className='pt-[160.5px] pb-12.5 layout-container max-[700px]:pt-37.5 max-[482px]:pt-25'>
					<Providers>{children}{overlay}</Providers>
				</main>
            <Footer/>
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
