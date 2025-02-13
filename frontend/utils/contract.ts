import { ethers } from 'ethers';
import LineageNFT from '@/contracts/LineageNFT.json';

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_LINEAGE_NFT_ADDRESS || '0x306121D36cCFcDE9BecBc9C20323Ec793324ca0b';
const AMOY_CHAIN_ID = 80002;
const AMOY_RPC_URL = `https://polygon-amoy.infura.io/v3/${process.env.NEXT_PUBLIC_INFURA_IPFS_PROJECT_ID}`;

type LineageNFTContract = ethers.Contract & {
  mintNFT: (
    recipient: string,
    uri: string,
    title: string,
    description: string,
    mediaUrl: string,
    mediaType: string,
    format: string,
    language: string,
    creator: string,
    creatorRole: string,
    artifactDate: number,
    subjects: string[],
    originalSource: string,
    accessRights: string,
    contentHash: string
  ) => Promise<ethers.ContractTransactionResponse>;

  getNFTMetadata: (tokenId: number) => Promise<[
    string,  // title
    string,  // description
    string,  // mediaUrl
    string,  // mediaType
    string,  // format
    string,  // language
    string,  // creator
    string,  // creatorRole
    number,  // creationTimestamp
    number,  // artifactDate
    string,  // originalSource
    string,  // accessRights
    string   // contentHash
  ]>;

  getSubjects: (tokenId: number) => Promise<string[]>;
  getChainOfCustody: (tokenId: number) => Promise<string[]>;
  getVerifiers: (tokenId: number) => Promise<string[]>;
  addVerifier: (tokenId: number, verifier: string) => Promise<ethers.ContractTransactionResponse>;
  addCustodian: (tokenId: number, custodian: string) => Promise<ethers.ContractTransactionResponse>;
};

export const checkNetwork = async () => {
  console.log('🔍 Checking network configuration...');
  if (typeof window === 'undefined' || !window.ethereum) {
    console.error('❌ No ethereum object found');
    return false;
  }
  
  try {
    const chainId = await window.ethereum.request({ method: 'eth_chainId' });
    console.log('Current Chain ID:', parseInt(chainId), 'Expected:', AMOY_CHAIN_ID);
    
    if (parseInt(chainId) !== AMOY_CHAIN_ID) {
      console.log('⚠️ Wrong network detected. Attempting to switch...');
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: `0x${AMOY_CHAIN_ID.toString(16)}` }],
        });
        console.log('✅ Successfully switched to AMOY network');
        return true;
      } catch (error: any) {
        if (error.code === 4902) {
          try {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [
                {
                  chainId: `0x${AMOY_CHAIN_ID.toString(16)}`,
                  chainName: 'Polygon Amoy',
                  nativeCurrency: {
                    name: 'MATIC',
                    symbol: 'MATIC',
                    decimals: 18,
                  },
                  rpcUrls: [AMOY_RPC_URL],
                  blockExplorerUrls: ['https://www.oklink.com/amoy'],
                },
              ],
            });
            return true;
          } catch (addError: any) {
            console.error('❌ Failed to add network:', addError.message);
            return false;
          }
        }
        console.error('❌ Failed to switch network:', error.message);
        return false;
      }
    }
    console.log('✅ Already on correct network');
    return true;
  } catch (error: any) {
    console.error('❌ Error checking network:', error.message);
    return false;
  }
};

export const connectWallet = async () => {
  console.log('🔑 Attempting to connect wallet...');
  if (typeof window === 'undefined' || !window.ethereum) {
    console.error('❌ No ethereum object found');
    throw new Error('Please install MetaMask or another web3 wallet');
  }

  try {
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    console.log('✅ Wallet connected:', accounts[0]);
    return accounts[0];
  } catch (error: any) {
    console.error('❌ Error connecting wallet:', error.message);
    throw error;
  }
};

export const getContract = async (withSigner = false): Promise<LineageNFTContract> => {
  console.log('📄 Getting contract instance...');
  console.log('Contract address:', CONTRACT_ADDRESS);
  
  if (typeof window === 'undefined' || !window.ethereum) {
    console.error('❌ No ethereum object found');
    throw new Error('Please install MetaMask or another web3 wallet');
  }

  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    console.log('✅ Provider initialized');
    
    const contract = new ethers.Contract(
      CONTRACT_ADDRESS, 
      LineageNFT.abi, 
      provider
    ) as unknown as LineageNFTContract;
    
    if (withSigner) {
      console.log('🔏 Getting signer...');
      const signer = await provider.getSigner();
      console.log('✅ Signer obtained:', await signer.getAddress());
      return contract.connect(signer) as unknown as LineageNFTContract;
    }

    return contract;
  } catch (error: any) {
    console.error('❌ Error getting contract:', error.message);
    throw error;
  }
}; 