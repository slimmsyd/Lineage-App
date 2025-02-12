import { ethers } from 'ethers';
import LineageNFT from '@/contracts/LineageNFT.json';

export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_LINEAGE_NFT_ADDRESS;

export async function getContract(withSigner = false) {
  if (!window.ethereum) {
    throw new Error('Please install MetaMask to interact with this feature');
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  
  if (withSigner) {
    const signer = await provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS!, LineageNFT.abi, signer);
  }

  return new ethers.Contract(CONTRACT_ADDRESS!, LineageNFT.abi, provider);
}

export async function connectWallet() {
  if (!window.ethereum) {
    throw new Error('Please install MetaMask to interact with this feature');
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  await provider.send('eth_requestAccounts', []);
  const signer = await provider.getSigner();
  return signer.address;
}

export async function checkNetwork() {
  if (!window.ethereum) return false;

  try {
    const chainId = await window.ethereum.request({ method: 'eth_chainId' });
    // Polygon zkEVM Testnet
    if (chainId !== '0x98c') {
      const switched = await switchToZkEVMTestnet();
      return switched;
    }
    return true;
  } catch (error) {
    console.error('Error checking network:', error);
    return false;
  }
}

export async function switchToZkEVMTestnet() {
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: '0x98c' }], // 2442 in hex
    });
    return true;
  } catch (switchError: any) {
    // This error code indicates that the chain has not been added to MetaMask
    if (switchError.code === 4902) {
      try {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: '0x98c',
            chainName: 'Polygon zkEVM Testnet',
            nativeCurrency: {
              name: 'ETH',
              symbol: 'ETH',
              decimals: 18
            },
            rpcUrls: ['https://rpc.cardona.zkevm-rpc.com'],
            blockExplorerUrls: ['https://testnet-zkevm.polygonscan.com']
          }]
        });
        return true;
      } catch (addError) {
        console.error('Error adding network:', addError);
        return false;
      }
    }
    console.error('Error switching network:', switchError);
    return false;
  }
} 