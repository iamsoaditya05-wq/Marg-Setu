import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/layout/Providers';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: {
    default: 'Marg Setu — Smart Bhopal Infrastructure Monitor',
    template: '%s | Marg Setu',
  },
  description:
    'Marg Setu helps citizens, municipal authorities, and contractors collaboratively manage road development projects, blockages, pollution hotspots, and infrastructure in Bhopal.',
  keywords: ['Bhopal', 'infrastructure', 'smart city', 'road repair', 'pollution', 'traffic', 'civic'],
  authors: [{ name: 'Marg Setu Team' }],
  creator: 'Marg Setu',
  manifest: '/manifest.json',
  icons: { icon: '/favicon.ico', apple: '/apple-touch-icon.png' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://margsetu.in',
    title: 'Marg Setu — Smart Bhopal Infrastructure Monitor',
    description: 'Real-time civic infrastructure monitoring platform for Bhopal',
    siteName: 'Marg Setu',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
