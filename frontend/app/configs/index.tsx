"use client";
import { defaultWagmiConfig } from "@web3modal/wagmi/react/config";

import { cookieStorage, createStorage } from "wagmi";
import { coinbaseWallet } from "wagmi/connectors";
import { base } from "viem/chains";
import { Connection, clusterApiUrl } from "@solana/web3.js";
import { Chain } from "viem";

// Get projectId at https://cloud.walletconnect.com
export const projectId = process.env.NEXT_PUBLIC_PROJECT_ID;

// Provide a more informative error message
if (!projectId) {
  console.error("WalletConnect Project ID is not defined. Please make sure NEXT_PUBLIC_PROJECT_ID is set in your environment variables.");
  // Use a default project ID for development (if you have one) or throw a more informative error
  throw new Error("WalletConnect Project ID is not configured. Please check your environment variables.");
}

// Solana connection configuration
export const solanaConnection = new Connection(
  // You can change the network to 'mainnet-beta', 'testnet', or 'devnet'
  clusterApiUrl('devnet'),
  'confirmed'
);

// Define Solana chain configuration
const solana: Chain = {
  id: 245022934,
  name: 'Solana',
  nativeCurrency: {
    decimals: 9,
    name: 'SOL',
    symbol: 'SOL',
  },
  rpcUrls: {
    default: { http: [clusterApiUrl('devnet')] },
    public: { http: [clusterApiUrl('devnet')] },
  },
  blockExplorers: {
    default: { name: 'Solana Explorer', url: 'https://explorer.solana.com' },
  },
};

const metadata = {
  name: "Kinnected",
  description:
    "You Will Remember.You will Never Forget. Kinnected through generations and generations to come.",
  url: "https://web3modal.com", // origin must match your domain & subdomain
  icons: ["https://avatars.githubusercontent.com/u/37784886"],
};

// You can keep your existing chain configurations
export const chains = [base];

// Create wagmiConfig
const connectors = [
  coinbaseWallet({
    appName: "Kinnected Forever", // Customize app name for Coinbase Wallet
    
    // Ensure that chains are passed to the connector
  }),
];

export const config = defaultWagmiConfig({
  chains: [base, solana],
  connectors,
  projectId,
  metadata,
  ssr: true,
  storage: createStorage({
    storage: cookieStorage,
  }),
});
