import { defaultWagmiConfig } from "@web3modal/wagmi/react";
import { polygonZkEvmTestnet } from 'viem/chains';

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

// Custom Polygon zkEVM Testnet Configuration
export const zkEVMTestnet = {
  ...polygonZkEvmTestnet,
  rpcUrls: {
    ...polygonZkEvmTestnet.rpcUrls,
    default: {
      http: ['https://rpc.cardona.zkevm-rpc.com']
    },
    public: {
      http: ['https://rpc.cardona.zkevm-rpc.com']
    }
  }
};

// Wagmi Config
export const config = defaultWagmiConfig({
  chains: [zkEVMTestnet],
  projectId,
  metadata,
  enableWalletConnect: true,
  enableInjected: true,
  enableEIP6963: true,
  enableCoinbase: true,
}); 