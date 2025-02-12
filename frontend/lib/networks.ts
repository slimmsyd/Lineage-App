import { Chain } from 'viem';
import { mainnet, polygon } from 'viem/chains';

// Export Ethereum mainnet
export const ethereumMainnet = mainnet;

// Export Polygon mainnet
export const polygonMainnet = polygon;

// Define zkEVM testnet configuration
export const polygonZkEvmTestnet: Chain = {
  id: 1442,
  name: 'Polygon zkEVM Testnet',
  network: 'polygon-zkevm-testnet',
  nativeCurrency: {
    name: 'Ethereum',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ['https://rpc.public.zkevm-test.net'],
    },
    public: {
      http: ['https://rpc.public.zkevm-test.net'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Explorer',
      url: 'https://explorer.public.zkevm-test.net',
    },
  },
  testnet: true,
};

// Define Amoy testnet configuration
export const polygonAmoy: Chain = {
  id: 80002,
  name: 'Polygon Amoy Testnet',
  network: 'polygon-amoy',
  nativeCurrency: {
    name: 'MATIC',
    symbol: 'MATIC',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ['https://rpc.amoy.network'],
    },
    public: {
      http: ['https://rpc.amoy.network'],
    },
  },
  blockExplorers: {
    default: {
      name: 'PolygonScan',
      url: 'https://www.oklink.com/amoy',
    },
  },
  testnet: true,
}; 