import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import '@solana/wallet-adapter-react-ui/styles.css';

import AuthProvider from '@/components/providers/session-provider';
import NavWrapper from '@/components/nav-wrapper';
import FooterWrapper from '@/components/footer-wrapper';
import { GoogleTagManager } from "@next/third-parties/google";
import SessionWrapper from '@/app/ProvidersWrapper';
import Web3ModalProvider from '@/app/contexts/Web3Modal';
import { Toaster } from 'sonner';
const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://www.kinnected.life'),
  title: 'Kinnected - Preserve Your Family Legacy Forever',
  description: 'Preserve and share your family memories, stories, and connections for generations to come.',
  openGraph: {
    title: 'Kinnected - Family Legacy Platform',
    description: 'Preserve and share your family memories, stories, and connections for generations to come.',
    url: 'https://www.kinnected.life',
    siteName: 'Kinnected',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Kinnected - Family Legacy Platform',
      }
    ],
    locale: 'en_US',
    type: 'website',
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/icon.png' },
    ],
    apple: [
      { url: '/apple-icon.png' },
    ],
    other: [
      {
        rel: 'apple-touch-icon-precomposed',
        url: '/apple-touch-icon-precomposed.png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kinnected - Family Legacy Platform',
    description: 'Preserve and share your family memories, stories, and connections for generations to come.',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({
  children,
}: { 
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body className={inter.className}>
        <GoogleTagManager gtmId="G-WD57CE4EK8" />
        <SessionWrapper>
          <Web3ModalProvider>
          <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <div className="flex min-h-screen flex-col">
              <NavWrapper />

              <main className="flex-1">{children}</main>
           
            </div>
          </ThemeProvider>
          </AuthProvider>
          </Web3ModalProvider>
        </SessionWrapper>
        <Toaster position="top-right" />
      </body>
    </html>
  );
}