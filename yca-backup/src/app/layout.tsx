import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const inter = localFont({
  src: '/fonts/inter-100_900.woff2',
  variable: '--font-inter',
  display: 'swap',
});

const playfair = localFont({
  src: '/fonts/playfair-display-400_900.woff2',
  variable: '--font-playfair',
  display: 'swap',
  weight: '400 900',
});

const urdu = localFont({
  src: '/fonts/noto-nastaliq-urdu-400.woff2',
  variable: '--font-urdu',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://1nationpakistan.org'),
  title: {
    default: 'One Nation Pakistan — Be a Nation, Not Separation',
    template: '%s | One Nation Pakistan',
  },
  description:
    'A registered non-profit organization fostering national unity, social cohesion, and direct welfare support across Pakistan.',
  icons: { icon: '/icon.svg' },
  openGraph: {
    title: 'One Nation Pakistan',
    description: 'Be a Nation, Not Separation. A registered non-profit fostering national unity and direct welfare across Pakistan.',
    type: 'website',
    locale: 'en_PK',
  },
};

export const viewport: Viewport = {
  themeColor: '#005f2e',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${playfair.variable} ${urdu.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
