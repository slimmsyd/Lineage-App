'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/navbar';

export default function NavWrapper() {
  const pathname = usePathname();
  
  if (pathname?.includes('dashboard') || pathname?.includes('settings')) return null;
  return <Navbar />;
} 