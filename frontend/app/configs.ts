import { defaultWagmiConfig } from "@web3modal/wagmi/react";
import { polygonZkEvmTestnet, polygonMumbai } from 'wagmi/chains';

// Web3Modal Project ID from WalletConnect Cloud
export const projectId = process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID || "";

// Solana Connection Configuration
export const solanaConnection = {
  rpcEndpoint: process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://api.devnet.solana.com"
};

// Metadata for your dApp
const metadata = {
  name: 'Lineage NFT',
  description: 'Preserve Your Family Legacy Forever',
  url: 'https://www.kinnected.life',
  icons: ['https://www.kinnected.life/icon.png']
};

// Polygon Amoy Testnet Configuration (based on Mumbai)
export const amoyTestnet = {
  ...polygonMumbai,
  id: 80001,
  name: 'Polygon Amoy',
  network: 'amoy',
  rpcUrls: {
    default: {
      http: ['https://rpc-amoy.polygon.technology']
    },
    public: {
      http: ['https://rpc-amoy.polygon.technology']
    }
  },
  blockExplorers: {
    default: {
      name: 'OKLink',
      url: 'https://www.oklink.com/amoy'
    }
  }
};

// Wagmi Config
export const config = defaultWagmiConfig({
  chains: [polygonZkEvmTestnet, amoyTestnet],
  projectId,
  metadata,
  enableWalletConnect: true,
  enableInjected: true,
  enableEIP6963: true,
  enableCoinbase: true,
}); 