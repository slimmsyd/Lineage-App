import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';

import AuthProvider from '@/components/providers/session-provider';
import NavWrapper from '@/components/nav-wrapper';
import FooterWrapper from '@/components/footer-wrapper';
import { GoogleTagManager } from "@next/third-parties/google";

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Invoice Magic ',
  description: `Invoice Magi tackles a common problem that every small business owner and freelancer faces: administrative paperwork. As Henry David Thoreau said, "Our life is frittered away by detail. Simplify! Simplify!" That's exactly what Invoice Magi aims to do.`,
};

export default function RootLayout({
  children,
}: { 
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <GoogleTagManager gtmId="G-F3F86GSCB4" />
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
           
           <FooterWrapper />
            </div>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}