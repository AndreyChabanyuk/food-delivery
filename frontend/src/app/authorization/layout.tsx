import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthorizationLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
