import type { Metadata } from "next";
import "./globals.css";
import { Poppins } from 'next/font/google';
import { AppChrome } from './AppChrome';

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
