'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/navbar';

export default function NavWrapper() {
  const pathname = usePathname();
  
  if (pathname?.includes('dashboard') || pathname?.includes('settings') || pathname?.includes('app')) return null;
  return <Navbar />;
} 