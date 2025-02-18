import { ethers } from 'ethers';
import LineageNFT from '@/contracts/LineageNFT.json';
import MultiSigLineage from '@/contracts/MultiSigLineage.json';
import RelationshipRecord from '@/contracts/RelationshipRecord.json';

const CONTRACTS = {
  LineageNFT: {
    address: process.env.NEXT_PUBLIC_LINEAGE_NFT_ADDRESS || '0x6033083353649d2527C15deC68c8F6Dc5727a802',
    abi: LineageNFT.abi
  },
  MultiSigLineage: {
    address: process.env.NEXT_PUBLIC_MULTISIG_LINEAGE_ADDRESS || '0xFDA084E12232D0ab7A545DE3C6eD0D9D6404e20D',
    abi: MultiSigLineage.abi
  },
  RelationshipRecord: {
    address: process.env.NEXT_PUBLIC_RELATIONSHIP_RECORD_ADDRESS || '0x0f1aB074B02e3170dFb7ede305521D7ED2Ee8ef2',
    abi: RelationshipRecord.abi
  }
};

const AMOY_CHAIN_ID = 80002;
const AMOY_NETWORK_CONFIG = {
  chainId: `0x${AMOY_CHAIN_ID.toString(16)}`,
  chainName: 'Polygon Amoy',
  nativeCurrency: {
    name: 'MATIC',
    symbol: 'MATIC',
    decimals: 18,
  },
  rpcUrls: [`https://polygon-amoy.infura.io/v3/${process.env.NEXT_PUBLIC_INFURA_API_KEY}`],
  blockExplorerUrls: ['https://www.oklink.com/amoy'],
};

type LineageNFTContract = ethers.Contract & {
  mintNFT: (params: MintParams) => Promise<ethers.ContractTransactionResponse>;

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

// Add MultiSigLineage contract type
type MultiSigLineageContract = ethers.Contract & {
  createNFTRequest: {
    (
      tokenURI: string,
      title: string,
      description: string,
      mediaUrl: string,
      mediaType: string,
      format: string,
      language: string,
      creator_name: string,
      creatorRole: string,
      artifactDate: number,
      subjects: string[],
      originalSource: string,
      accessRights: string,
      contentHash: string
    ): Promise<ethers.ContractTransactionResponse>;
    estimateGas: (
      tokenURI: string,
      title: string,
      description: string,
      mediaUrl: string,
      mediaType: string,
      format: string,
      language: string,
      creator_name: string,
      creatorRole: string,
      artifactDate: number,
      subjects: string[],
      originalSource: string,
      accessRights: string,
      contentHash: string
    ) => Promise<bigint>;
  };

  validateNFTRequest: (requestId: string | number) => Promise<ethers.ContractTransactionResponse>;
  getRequestValidationStatus: (requestId: string | number) => Promise<{
    validationCount: number;
    isMinted: boolean;
    hasUserValidated: boolean;
  }>;
  getRequestDetails: (requestId: string | number) => Promise<{
    creator: string;
    title: string;
    description: string;
    mediaUrl: string;
    mediaType: string;
    creator_name: string;
    timestamp: number;
    validationCount: number;
    isMinted: boolean;
  }>;
  getValidators: () => Promise<string[]>;
  getPendingValidationsForValidator: (validator: string) => Promise<string[]>;
  addValidator: (validator: string) => Promise<ethers.ContractTransactionResponse>;
  removeValidator: (validator: string) => Promise<ethers.ContractTransactionResponse>;
  getValidatorCount: () => Promise<number>;
  isValidator: (address: string) => Promise<boolean>;
  checkValidatorStatus: (account: string) => Promise<boolean>;
  getAllValidatorsWithStatus: () => Promise<[string[], boolean[]]>;
};

// Add RelationshipRecord contract type
type RelationshipRecordContract = ethers.Contract & {
  proposeRelationship: (
    invitee: string,
    relationType: string,
    metadata: string
  ) => Promise<ethers.ContractTransactionResponse>;

  signRelationship: (
    recordId: number
  ) => Promise<ethers.ContractTransactionResponse>;

  getRelationship: (recordId: number) => Promise<{
    inviter: string;
    invitee: string;
    relationType: string;
    status: number;
    createdAt: number;
    confirmedAt: number;
    metadata: string;
  }>;

  getRelationshipMetadata: (recordId: number) => Promise<{
    documents: string[];
    sharedMemories: string[];
    trustLevel: number;
    lastInteraction: number;
    isEmergencyContact: boolean;
    permissions: string[];
  }>;

  getRelationshipsByAddress: (address: string) => Promise<number[]>;
  hasSigned: (recordId: number, signer: string) => Promise<boolean>;
  getSigningStatus: (recordId: number) => Promise<[boolean, boolean]>;
  addDocument: (recordId: number, documentUri: string) => Promise<ethers.ContractTransactionResponse>;
  addSharedMemory: (recordId: number, memoryId: string) => Promise<ethers.ContractTransactionResponse>;
  updateTrustLevel: (recordId: number, newLevel: number) => Promise<ethers.ContractTransactionResponse>;
  setEmergencyContact: (recordId: number, status: boolean) => Promise<ethers.ContractTransactionResponse>;
};

interface MintParams {
  recipient: string;
  uri: string;
  title: string;
  description: string;
  mediaUrl: string;
  mediaType: string;
  format: string;
  language: string;
  creator: string;
  creatorRole: string;
  artifactDate: number;
  subjects: string[];
  originalSource: string;
  accessRights: string;
  contentHash: string;
}

export const checkNetwork = async () => {
  // console.log('🔍 Checking network configuration...');
  if (typeof window === 'undefined' || !window.ethereum) {
    // console.error('❌ No ethereum object found');
    return false;
  }
  
  try {
    const chainId = await window.ethereum.request({ method: 'eth_chainId' });
    // console.log('Current Chain ID:', parseInt(chainId), 'Expected:', AMOY_CHAIN_ID);
    
    if (parseInt(chainId) !== AMOY_CHAIN_ID) {
      // console.log('⚠️ Wrong network detected. Attempting to switch...');
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: AMOY_NETWORK_CONFIG.chainId }],
        });
        // console.log('✅ Successfully switched to AMOY network');
        return true;
      } catch (error: any) {
        if (error.code === 4902) {
          try {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [AMOY_NETWORK_CONFIG],
            });
            return true;
          } catch (addError: any) {
            // console.error('❌ Failed to add network:', addError.message);
            return false;
          }
        }
        // console.error('❌ Failed to switch network:', error.message);
        return false;
      }
    }
    // console.log('✅ Already on correct network');
    return true;
  } catch (error: any) {
    // console.error('❌ Error checking network:', error.message);
    return false;
  }
};

export const connectWallet = async () => {
  // console.log('🔑 Attempting to connect wallet...');
  if (typeof window === 'undefined' || !window.ethereum) {
    // console.error('❌ No ethereum object found');
    throw new Error('Please install MetaMask or another web3 wallet');
  }

  try {
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    // console.log('✅ Wallet connected:', accounts[0]);
    return accounts[0];
  } catch (error: any) {
    // console.error('❌ Error connecting wallet:', error.message);
    throw error;
  }
};

export const getContract = async (type: 'LineageNFT' | 'MultiSigLineage' | 'RelationshipRecord' = 'LineageNFT') => {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('Please install MetaMask or another web3 wallet');
  }

  await checkNetwork();

  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const contract = CONTRACTS[type];
    
    // Add debug logging
    console.log('Contract setup:', {
      address: contract.address,
      abiMethods: contract.abi.filter((x: any) => x.type === 'function').map((x: any) => x.name),
      signer: await signer.getAddress()
    });

    const contractInstance = new ethers.Contract(
      contract.address, 
      contract.abi, 
      signer
    );

    return type === 'RelationshipRecord' 
      ? contractInstance as RelationshipRecordContract
      : type === 'LineageNFT'
        ? contractInstance as LineageNFTContract
        : contractInstance as MultiSigLineageContract;
  } catch (error) {
    console.error('Contract creation error:', error);
    throw new Error('Failed to connect to the network. Please try again.');
  }
}; 