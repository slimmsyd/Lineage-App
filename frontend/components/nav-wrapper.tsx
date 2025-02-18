'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/navbar';
import { useAccount, useDisconnect, useEnsAddress } from "wagmi";
import React, { FC, RefObject } from "react";
import { useWeb3Modal } from "@web3modal/wagmi/react";


export default function NavWrapper() {
  const pathname = usePathname();
  
  if (pathname?.includes('dashboard') || pathname?.includes('settings') || pathname?.includes('app') || pathname?.includes('familyTree') || pathname?.includes('legacyNFT') || pathname?.includes('community')) return null;
  return <Navbar />;
} 