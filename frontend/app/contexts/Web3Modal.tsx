"use client";

import React, { ReactNode, useMemo } from "react";
import { config, projectId, solanaConnection } from "@/app/configs";
import { createWeb3Modal, defaultWagmiConfig } from "@web3modal/wagmi/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { State, WagmiProvider } from "wagmi";
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
} from '@solana/wallet-adapter-wallets';
import { polygonZkEvmTestnet } from '@/lib/networks';

require('@solana/wallet-adapter-react-ui/styles.css');

// Setup queryClient
const queryClient = new QueryClient();

if (!projectId) throw new Error("Project ID is not defined");

// Define metadata for your Web3Modal configuration
const metadata = {
  name: 'Lineage NFT',
  description: 'Preserve Your Family Legacy Forever',
  url: 'https://www.kinnected.life', 
  icons: ['https://www.kinnected.life/icon.png']
};

// Import the network configurations from our networks.ts file
import { polygonAmoy } from '@/lib/networks';

// Create wagmi config with both testnets
const wagmiConfig = defaultWagmiConfig({
  chains: [polygonZkEvmTestnet, polygonAmoy], 
  projectId,
  metadata,
  enableWalletConnect: true,
  enableInjected: true,
  enableEIP6963: true,
  enableCoinbase: true,
});

// Create modal
createWeb3Modal({
  wagmiConfig,
  projectId,
  enableAnalytics: true,
  enableOnramp: true,
  themeMode: 'light',
  themeVariables: {
    '--w3m-accent': '#3B35C3',
    '--w3m-border-radius-master': '0.5rem',
  },
});

export default function Web3ModalProvider({
  children,
  initialState,
}: {
  children: ReactNode;
  initialState?: State;
}) {
  // Setup Solana wallet adapters
  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new SolflareWalletAdapter(),
    ],
    []
  );

  return (
    <ConnectionProvider endpoint={solanaConnection.rpcEndpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <WagmiProvider config={wagmiConfig} initialState={initialState}>
            <QueryClientProvider client={queryClient}>
              {children}
            </QueryClientProvider>
          </WagmiProvider>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}