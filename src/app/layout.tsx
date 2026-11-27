import type { Metadata, Viewport } from 'next';
import { Fraunces, Inter } from 'next/font/google';
import { ClientLayout } from './client-layout';
import '@/app/globals.css';

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: "3RDY'S Food House - Love at first Bite",
  description: "3RDY'S Food House brings you delicious, freshly prepared Filipino meals. Skip the line — order ahead and pick up at your scheduled time.",
  keywords: ["restaurant", "food", "pre-order", "Filipino", "Davao City", "pickup"],
  authors: [{ name: "3RDY'S Food House" }],
  creator: "3RDY'S Food House",
  publisher: "3RDY'S Food House",
  robots: "index, follow",
  openGraph: {
    type: 'website',
    locale: 'en_PH',
    url: 'https://3rdysfoodhouse.com',
    siteName: "3RDY'S Food House",
    title: "3RDY'S Food House - Love at first Bite",
    description: "3RDY'S Food House brings you delicious, freshly prepared Filipino meals. Skip the line — order ahead and pick up at your scheduled time.",
    images: [
      {
        url: `${BASE_PATH}/images/sizzling-signature-platter.jpg`,
        width: 1200,
        height: 630,
        alt: "3RDY'S Food House Signature Platter",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "3RDY'S Food House - Love at first Bite",
    description: "3RDY'S Food House brings you delicious, freshly prepared Filipino meals.",
    images: [`${BASE_PATH}/images/sizzling-signature-platter.jpg`],
  },
  icons: {
    icon: `${BASE_PATH}/images/favicon.ico`,
    shortcut: `${BASE_PATH}/images/favicon-16.png`,
    apple: `${BASE_PATH}/images/favicon-180.png`,
  },
  manifest: `${BASE_PATH}/manifest.json`,
};

export const viewport: Viewport = {
  themeColor: '#FAF8FF',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-PH" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col">
        <a href="#main-content" className="skip-link sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-50 btn-primary">
          Skip to main content
        </a>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
