"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Star,
  Upload,
  Image as ImageIcon,
  FileText,
  Film,
  Music,
  Plus,
  Info,
  Lock,
  Calendar,
  Loader2,
  X,
  ArrowRight,
  Share2,
  ExternalLink,
  Clock,
  Hash,
  Database,
  Shield,
  LayoutGrid,
  Layout,
  Globe,
  BookOpen,
  Tag,
} from "lucide-react";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { RightDashboard } from "@/components/RightDashboard";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { fetchUserDetails } from "@/lib/user";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { ethers } from 'ethers';
import LineageNFT from '@/contracts/LineageNFT.json';
import { uploadFileToArweave, uploadMetadataToArweave } from '@/utils/arweave';
import { getContract, checkNetwork, connectWallet } from '@/utils/contract';
import { toast } from 'sonner';

interface NFTCapsule {
  id: string;
  title: string;
  description: string;
  mediaUrl: string;
  type: "image" | "video" | "audio" | "document";
  status: "draft" | "minting" | "minted" | "pending" | "validating";
  date: string;
  format?: string;
  language?: string;
  creator?: string;
  creatorRole?: string;
  subjects?: string[];
  originalSource?: string;
  chainOfCustody?: string[];
  verifiers?: string[];
  accessRights?: string;
  contentHash?: string;
  contractType: 'standard' | 'multisig';
  validationCount?: number;
  requiredValidations?: number;
  minter?: string;
  creatorWallet?: string;
}

interface UserState {
  name: string;
  avatar: string;
  rewardPoints: number;
  role: string;
  familyRole: string;
  email?: string;
  workspaces?: Array<{
    workspaceId: string;
    role: string;
    relationshipToInviter: string | null;
    joinedAt: string;
    entityId: string;
    entityName: string;
    metadataTxId: string;
    type: string;
  }>;
  primaryWallet: string | null;
}

export default function LegacyNFTPage() {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [customPreviewFile, setCustomPreviewFile] = useState<File | null>(null);
  const [customPreviewUrl, setCustomPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [capsules, setCapsules] = useState<NFTCapsule[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
 
  const [userDetails, setUserDetails] = useState<UserState>({
    name: "User",
    avatar: "/dashboard/avatar.jpeg",
    rewardPoints: 10,
    role: "member",
    familyRole: "Member",
    email: "",
    workspaces: [],
    primaryWallet: null
  });
  const [artifactDate, setArtifactDate] = useState<Date | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [selectedCapsule, setSelectedCapsule] = useState<NFTCapsule | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'showcase' | 'timeline'>('grid');
  const [format, setFormat] = useState("");
  const [language, setLanguage] = useState("English");
  const [subjects, setSubjects] = useState<string[]>([]);
  const [originalSource, setOriginalSource] = useState("");
  const [accessRights, setAccessRights] = useState("Family Members");
  const [subjectInput, setSubjectInput] = useState("");
  const [isMultiSig, setIsMultiSig] = useState(false);
  const [validators, setValidators] = useState<Array<{ address: string }>>([]);
  const [nftType, setNftType] = useState<'standard' | 'multisig'>('standard');
  const [standardNFTs, setStandardNFTs] = useState<NFTCapsule[]>([]);
  const [multiSigNFTs, setMultiSigNFTs] = useState<NFTCapsule[]>([]);

  useEffect(() => {
    const loadUserDetails = async () => {
      try {
        const details = await fetchUserDetails();
        console.log("User details in the Legacy NFT page:", details);

        setUserDetails({
          name: details.name || "User",
          avatar: details.profileImage || details.avatar || "/dashboard/avatar.jpeg",
          rewardPoints: details.rewardPoints || 0,
          role: details.role || "member",
          familyRole: details.familyRole || "Member",
          email: details.email,
          workspaces: details.workspaces || [],
          primaryWallet: details.primaryWallet || null
        });


        // Log workspace information
        if (details.workspaces && details.workspaces.length > 0) {
          // console.log("User's workspaces:", details.workspaces);
          const primaryWorkspace = details.workspaces[0]; // Assuming first workspace is primary
          // console.log("Primary workspace:", primaryWorkspace);
        }
      } catch (error) {
        console.error('Error loading user details:', error);
      }
    };

    loadUserDetails();
  }, []);

  // Separate fetch functions for each contract type
  const fetchStandardNFTs = async (address: string) => {
    try {
      // console.log('🔍 [Standard NFTs] Starting fetch for address:', address);
      const contract = await getContract('LineageNFT');
      

      const balance = await contract.balanceOf(address);
      // console.log('📊 [Standard NFTs] NFT Balance:', balance.toString());
      

      if (Number(balance) === 0) {
        // console.log('❌ [Standard NFTs] No NFTs found for this address');
        return [];
      }

      // Array to store NFTs
      const nfts: NFTCapsule[] = [];
      
      // Iterate through potential token IDs
      for (let tokenId = 1; tokenId <= Number(balance); tokenId++) {
        try {
          // console.log(`🔄 [Standard NFTs] Processing token ID ${tokenId}...`);
          const owner = await contract.ownerOf(tokenId);
          // console.log(`👤 [Standard NFTs] Token ${tokenId} owner:`, owner);
          // console.log(`🎯 [Standard NFTs] Current address:`, address);
          
          if (owner.toLowerCase() === address.toLowerCase()) {
            console.log(`✅ [Standard NFTs] Found matching token ${tokenId}, fetching metadata...`);
            
            const tokenURI = await contract.tokenURI(tokenId);
            console.log(`🔗 [Standard NFTs] Token URI:`, tokenURI);

            if (tokenURI) {
              try {
                const response = await fetch(tokenURI);
                const metadata = await response.json();
                console.log(`📝 [Standard NFTs] Metadata for token ${tokenId}:`, metadata);

                const nft: NFTCapsule = {
                  id: tokenId.toString(),
                  title: metadata.name || `NFT #${tokenId}`,
                  description: metadata.description || '',
                  mediaUrl: metadata.image || metadata.mediaUrl || metadata.media,
                  type: metadata.mediaType || "image",
                  status: "minted",
                  date: metadata.artifactDate ? new Date(metadata.artifactDate).toISOString() : new Date().toISOString(),
                  format: metadata.format,
                  language: metadata.language,
                  creator: metadata.creator,
                  creatorRole: metadata.creatorRole,
                  subjects: metadata.subjects,
                  originalSource: metadata.originalSource,
                  chainOfCustody: metadata.chainOfCustody,
                  verifiers: metadata.verifiers,
                  accessRights: metadata.accessRights,
                  contentHash: metadata.contentHash,
                  contractType: 'standard',
                  minter: metadata.minter_details?.address,
                  creatorWallet: metadata.creator_details?.wallet
                };

                // console.log(`💎 [Standard NFTs] Processed NFT ${tokenId}:`, nft);
                nfts.push(nft);
              } catch (uriError) {
                console.error(`❌ [Standard NFTs] Error fetching metadata from URI for token ${tokenId}:`, uriError);
                // Create basic NFT object if metadata fetch fails
                const nft: NFTCapsule = {
                  id: tokenId.toString(),
                  title: `NFT #${tokenId}`,
                  description: '',
                  mediaUrl: tokenURI,
                  type: "image",
                  status: "minted",
                  date: new Date().toISOString(),
                  contractType: 'standard'
                };
                nfts.push(nft);
              }
            }
          }
        } catch (error) {
          console.error(`❌ [Standard NFTs] Error processing token ${tokenId}:`, error);
          continue;
        }
      }
      
      // console.log('✨ [Standard NFTs] Final NFTs array:', nfts);
      return nfts;
      
    } catch (error: any) {
      console.error('❌ [Standard NFTs] Error fetching NFTs:', error);
      return [];
    }
  };

  const fetchMultiSigNFTs = async (address: string) => {
    try {
      // console.log('🔍 [MultiSig NFTs] Starting fetch for address:', address);
      const contract = await getContract('MultiSigLineage');
      
      const requestCount = await contract.getRequestCount();
      // console.log('📊 [MultiSig NFTs] Total request count:', requestCount.toString());
      
      const nfts: NFTCapsule[] = [];

      for (let requestId = 1; requestId <= requestCount; requestId++) {
        try {
          console.log(`🔄 [MultiSig NFTs] Processing request ID ${requestId}...`);
          const details = await contract.getRequestDetails(requestId);
          console.log(`📝 [MultiSig NFTs] Request details for ${requestId}:`, details);

          if (details.creator.toLowerCase() === address.toLowerCase()) {
            const status = await contract.getRequestValidationStatus(requestId);
            console.log(`✅ [MultiSig NFTs] Validation status for ${requestId}:`, status);
            
            nfts.push({
              id: requestId.toString(),
              title: details.title,
              description: details.description,
              mediaUrl: details.mediaUrl,
              type: details.mediaType as "image" | "video" | "audio" | "document",
              status: status.isMinted ? "minted" : "pending",
              date: new Date(Number(details.timestamp) * 1000).toISOString(),
              validationCount: Number(status.validationCount),
              requiredValidations: 3,
              contractType: 'multisig' as const,
              minter: details.minter_address,
              creatorWallet: details.creator_wallet
            });
          }
        } catch (error) {
          console.error(`❌ [MultiSig NFTs] Error processing request ${requestId}:`, error);
          continue;
        }
      }

      console.log('✨ [MultiSig NFTs] Final MultiSig NFTs array:', nfts);
      return nfts;
      
    } catch (error: any) {
      console.error('❌ [MultiSig NFTs] Error fetching MultiSig NFTs:', error);
      return [];
    }
  };

  // Combined fetch function
  const fetchUserNFTs = async (address: string) => {
    console.log('🚀 [NFT Fetch] Starting NFT fetch process for address:', address);
    setIsLoading(true);
    
    try {
      const isCorrectNetwork = await checkNetwork();
      console.log('🌐 [NFT Fetch] Network check result:', isCorrectNetwork);

      if (!isCorrectNetwork) {
        console.warn('⚠️ [NFT Fetch] Incorrect network detected');
        toast.error('Network Connection Error', {
          description: 'Please connect to Polygon Amoy network to view your NFTs.',
          duration: 5000,
        });
        setCapsules([]);
        return;
      }

      // Fetch both types of NFTs
      console.log('📥 [NFT Fetch] Starting parallel NFT fetches...');
      const [standardNFTsResult, multiSigNFTsResult] = await Promise.all([
        (async () => {
          const nfts = await fetchStandardNFTs(address);
          console.log('📦 [NFT Fetch] Standard NFTs fetched:', nfts);
          setStandardNFTs(nfts);
          return nfts;
        })(),
        (async () => {
          const nfts = await fetchMultiSigNFTs(address);
          console.log('🔐 [NFT Fetch] MultiSig NFTs fetched:', nfts);
          setMultiSigNFTs(nfts);
          return nfts;
        })()
      ]);

      // Combine and sort NFTs
      const allNFTs = [...standardNFTsResult, ...multiSigNFTsResult].sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      console.log('🎉 [NFT Fetch] Combined and sorted NFTs:', allNFTs);
      
      if (allNFTs.length === 0) {
        console.log('ℹ️ [NFT Fetch] No NFTs found');
        toast.info('No NFTs found', {
          description: 'You haven\'t minted any NFTs yet. Create your first Legacy NFT to get started!'
        });
      }
      
      setCapsules(allNFTs);
    } catch (error: any) {
      console.error('❌ [NFT Fetch] Error in NFT fetch process:', error);
      toast.error(`Failed to load your NFTs: ${error.message}`);
      setCapsules([]);
    } finally {
      console.log('🏁 [NFT Fetch] Fetch process completed');
      setIsLoading(false);
    }
  };

  // Effect to handle wallet connection
  useEffect(() => {
    console.log("🔌 [Wallet] Starting wallet connection check");
    const checkWalletConnection = async () => {
      console.log("🔍 [Wallet] Checking wallet connection", {
        hasEthereum: typeof window !== 'undefined' && !!window.ethereum,
        primaryWallet: userDetails.primaryWallet
      });

      if (!userDetails.primaryWallet) {
        console.log("⚠️ [Wallet] No primary wallet found in user details");
        return;
      }

      if (typeof window !== 'undefined' && window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          console.log("👥 [Wallet] Retrieved accounts:", accounts);
          
          if (accounts.length > 0) {
            const address = accounts[0];
            console.log("✅ [Wallet] Using connected wallet address:", address);
            setWalletAddress(address);
            await fetchUserNFTs(address);
          } else {
            console.log("↩️ [Wallet] No connected accounts, falling back to primary wallet:", userDetails.primaryWallet);
            setWalletAddress(userDetails.primaryWallet);
            await fetchUserNFTs(userDetails.primaryWallet);
          }
        } catch (error) {
          console.error('❌ [Wallet] Error checking wallet connection:', error);
          console.log("↩️ [Wallet] Provider error, falling back to primary wallet:", userDetails.primaryWallet);
          setWalletAddress(userDetails.primaryWallet);
          await fetchUserNFTs(userDetails.primaryWallet);
        }
      } else {
        console.log("↩️ [Wallet] No ethereum provider, falling back to primary wallet:", userDetails.primaryWallet);
        setWalletAddress(userDetails.primaryWallet);
        await fetchUserNFTs(userDetails.primaryWallet);
      }
    };

    checkWalletConnection();

    // Add listener logging
    if (typeof window !== 'undefined' && window.ethereum) {
      window.ethereum.on('accountsChanged', async (accounts: string[]) => {
        console.log("👥 [Wallet] Accounts changed:", accounts);
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          await fetchUserNFTs(accounts[0]);
        } else {
          console.log("⚠️ [Wallet] No accounts available after change");
          setWalletAddress(null);
          setCapsules([]);
        }
      });
    }

    return () => {
      if (window.ethereum) {
        console.log("🔌 [Wallet] Removing account change listener");
        window.ethereum.removeListener('accountsChanged', () => {});
      }
    };
  }, [userDetails]);

  // Modify the existing connectWallet function
  const handleConnectWallet = async () => {
    try {
      const account = await connectWallet();
      setWalletAddress(account);
      await fetchUserNFTs(account);
      return account;
    } catch (error) {
      console.error('Error connecting wallet:', error);
      throw error;
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
      } else {
        // For non-image files, show default icon preview
        setPreviewUrl(null);
      }
    }
  };

  const handleCustomPreviewSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setCustomPreviewFile(file);
      const url = URL.createObjectURL(file);
      setCustomPreviewUrl(url);
    }
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      // Check if the file type is supported
      const supportedTypes = ['image/', 'video/', 'audio/', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (supportedTypes.some(type => file.type.startsWith(type))) {
        setSelectedFile(file);
        if (file.type.startsWith('image/')) {
          const url = URL.createObjectURL(file);
          setPreviewUrl(url);
          setCustomPreviewUrl(null);
          setCustomPreviewFile(null);
        } else {
          setPreviewUrl(null);
        }
      } else {
        toast.error('File type not supported');
      }
    }
  };

  const handleNavigation = (page: string) => {
    router.push(`/app/${page}`);
  };

  const mintNFTCapsule = async (
    account: string, // This should be an Ethereum address
    tokenURI: string,
    title: string,
    description: string,
    mainFileUrl: string,
    mediaType: string,
    fileFormat: string,
    language: string,
    userDetails: { name: string, familyRole: string },
    artifactDate: Date | number | string,
    subjects: string[],
    originalSource: string,
    accessRights: string,
    contentHash: string
  ) => {
    try {
      // Validate account is an address
      // Get the wallet address from state
      if (!walletAddress) {
        throw new Error('No wallet connected');
      }
      
      // If userDetails is not provided, fetch them
      if (!userDetails) {
        try {
          const details = await fetchUserDetails();
          userDetails = {
            name: details.name || "User",
            familyRole: details.familyRole || "Member"
          };
        } catch (error) {
          console.error('Error fetching user details:', error);
          throw new Error('Failed to fetch user details for minting');
        }
      }

      setIsUploading(true);

      // 1. Check network and connect wallet
      console.log('Step 1: Checking network and connecting wallet');
      const isCorrectNetwork = await checkNetwork();
      if (!isCorrectNetwork) {
        console.error('❌ Network check failed');
        toast.error('Please connect to Polygon Amoy network');
        return;
      }
      const account = await handleConnectWallet();
      console.log('Connected account:', account);

      // Create metadata using the passed in mainFileUrl
      console.log('Creating metadata with mainFileUrl:', mainFileUrl);
      const metadata = {
        name: title,
        description,
        image: mainFileUrl,
        external_url: mainFileUrl,
        animation_url: mediaType !== 'image' ? mainFileUrl : undefined,
        mediaType,
        artifactDate: new Date().toString(),
        type: "LegacyNFT",
        version: "1.0",
        storage: "arweave",
        attributes: [
          {
            trait_type: "NFT Type",
            value: "LegacyNFT"
          },
          {
            trait_type: "Media Type",
            value: mediaType
          },
          {
            trait_type: "Storage",
            value: "arweave"
          },
          {
            trait_type: "Creation Date",
            value: new Date().toString()
          },
          {
            trait_type: "Artifact Date",
            value: new Date().toString()
          },
          {
            trait_type: "Creator Name",
            value: userDetails.name
          },
          {
            trait_type: "Creator Role",
            value: userDetails.familyRole
          }
        ]
      };
      console.log('Metadata created:', metadata);

      // Upload metadata to Arweave
      console.log('Uploading metadata to Arweave');
      const metadataToastId = toast.loading('Preparing metadata...');
      const { arweaveUrl: tokenURI, arweaveId: metadataId } = await uploadMetadataToArweave(metadata);
      toast.dismiss(metadataToastId);
      console.log('Metadata uploaded to Arweave:', { tokenURI, metadataId });

      // Validate required fields
      if (!mainFileUrl) throw new Error('Media URL is required');
      if (!mediaType) throw new Error('Media type is required');
      if (!fileFormat) throw new Error('File format is required');

      // First, create the MintParams object correctly
      const mintParams = {
        recipient: account,
        uri: tokenURI,
        title: title,
        description: description,
        mediaUrl: mainFileUrl,
        mediaType: mediaType,
        format: fileFormat,
        language: language || 'English',
        creator: userDetails.name,
        creatorRole: userDetails.familyRole,
        artifactDate: Math.floor(new Date(artifactDate || Date.now()).getTime() / 1000),
        subjects: subjects || [],
        originalSource: originalSource || '',
        accessRights: accessRights || 'Family Members',
        contentHash: contentHash
      };

      console.log('Proceeding with mint params:', mintParams);

      try {
        // Get the contract instance
        const contract = await getContract('LineageNFT');
        
        // Call mintNFT with the struct as a single argument
        const tx = await contract.mintNFT(mintParams);

        return tx;
      } catch (error) {
        console.error('Minting error:', error);
        throw error;
      }
    } catch (error: any) {
      console.error('Detailed minting error:', {
        error,
        userDetails,
        account
      });
      throw new Error(`Minting failed: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  // Update the NFTDetailsDialog component
  const NFTDetailsDialog = ({ capsule, onClose }: { capsule: NFTCapsule, onClose: () => void }) => {
    // Add function to determine storage type from URL
    const getStorageType = (url: string): 'arweave' | 'pinata' => {
      if (url.includes('arweave.net') || url.includes('viewblock.io/arweave')) {
        return 'arweave';
      }
      return 'pinata';
    };

    // Modify getArweaveUrl to handle both cases
    const getStorageUrl = (mediaUrl: string) => {
      const storageType = getStorageType(mediaUrl);
      if (storageType === 'arweave') {
        const txId = mediaUrl.split('/').pop();
        return `https://viewblock.io/arweave/tx/${txId}`;
      } else {
        // For Pinata, extract IPFS hash
        const hash = mediaUrl.split('/').pop();
        return `https://gateway.pinata.cloud/ipfs/${hash}`;
      }
    };

    const getExplorerUrl = (tokenId: string) => {
      const networkId = process.env.NEXT_PUBLIC_NETWORK_ID || '80002';
      const contractAddress = process.env.NEXT_PUBLIC_LINEAGE_NFT_ADDRESS || '0x306121D36cCFcDE9BecBc9C20323Ec793324ca0b';
      
      if (networkId === '80002') {
        return `https://amoy.polygonscan.com/token/${contractAddress}?a=${tokenId}`;
      }
      
      const networkPrefix = networkId === '137' ? '' : networkId === '80001' ? 'mumbai.' : 'amoy.';
      return `https://${networkPrefix}polygonscan.com/token/${contractAddress}?a=${tokenId}`;
    };

    return (
      <Dialog open onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[800px] bg-white border-0 p-0 overflow-hidden">
          {/* Top Decorative Banner */}
          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-1.5 w-full" />
          
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X className="h-4 w-4 text-gray-500" />
          </button>

          <div className="p-6">
            {/* Header */}
            <div className="text-center space-y-2 mb-8">
              <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                {capsule.title}
              </DialogTitle>
              <DialogDescription className="text-sm text-gray-500">
                Digital Legacy • Created {new Date(capsule.date).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </DialogDescription>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Left Column - Media Display */}
              <div>
                {/* Media Preview */}
                <div className="relative aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-indigo-50 to-purple-50 border border-gray-100">
                  {capsule.type === "image" ? (
                    <Image
                      src={capsule.mediaUrl}
                      alt={capsule.title}
                      fill
                      className="object-cover"
                    />
                  ) : capsule.type === "video" ? (
                    <video
                      src={capsule.mediaUrl}
                      controls
                      className="w-full h-full object-cover"
                    />
                  ) : capsule.type === "audio" ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <audio src={capsule.mediaUrl} controls className="w-4/5" />
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <FileText className="w-16 h-16 text-indigo-400" />
                    </div>
                  )}

                  {/* Type Badge */}
                  <div className="absolute top-4 left-4">
                    <div className="px-3 py-1.5 rounded-full text-xs font-medium bg-white/95 text-gray-700 shadow-sm backdrop-blur-sm border border-gray-100/50 flex items-center gap-1.5">
                      {capsule.type === "image" && <ImageIcon className="w-3 h-3" />}
                      {capsule.type === "video" && <Film className="w-3 h-3" />}
                      {capsule.type === "audio" && <Music className="w-3 h-3" />}
                      {capsule.type === "document" && <FileText className="w-3 h-3" />}
                      {capsule.type.charAt(0).toUpperCase() + capsule.type.slice(1)}
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="mt-4 flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1 bg-white hover:bg-gray-50"
                    onClick={() => window.open(capsule.mediaUrl, '_blank')}
                  >
                    <ExternalLink className="w-4 h-4 mr-2 text-black" />
                    <span className="text-black">View Original</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 bg-white hover:bg-gray-50"
                    onClick={() => {
                      navigator.clipboard.writeText(capsule.mediaUrl);
                      toast.success('Link copied');
                    }}
                  >
                    <Share2 className="w-4 h-4 mr-2 text-black" />
                    <span className="text-black">Share</span>
                  </Button>
                </div>
              </div>

              {/* Right Column - Details */}
              <div className="space-y-6">
                {/* Description */}
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-gray-900">About this memory</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {capsule.description}
                  </p>
                </div>

                {/* NFT Details */}
                <div className="space-y-4 pt-4 border-t border-gray-100">
                  <h3 className="text-sm font-medium text-gray-900">NFT Details</h3>
                  <div className="grid gap-3">
                    {[
                      { icon: Hash, label: "Token ID", value: `#${capsule.id}` },
                      { icon: Database, label: "Storage", value: "Arweave" },
                      { 
                        icon: Shield, 
                        label: "Status", 
                        value: capsule.status,
                        badge: true,
                        color: capsule.status === "minted" ? "green" : "yellow"
                      }
                    ].map((detail, index) => (
                      <div key={index} className="flex items-center gap-3 py-2 px-3 rounded-lg bg-gray-50">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white">
                          <detail.icon className="w-4 h-4 text-gray-500" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs text-gray-500">{detail.label}</p>
                          {detail.badge ? (
                            <div className="flex items-center gap-1.5">
                              <div className={`w-1.5 h-1.5 rounded-full bg-${detail.color}-500`} />
                              <p className="text-sm font-medium text-gray-900 capitalize">{detail.value}</p>
                            </div>
                          ) : (
                            <p className="text-sm font-medium text-gray-900">{detail.value}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Updated Blockchain Info section */}
                <div className="pt-4 border-t border-gray-100 space-y-3">
                  <div className="flex gap-3">
                    <Button
                      className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90"
                      onClick={() => window.open(getExplorerUrl(capsule.id), '_blank')}
                    >
                      <Shield className="w-4 h-4 mr-2" />
                      View on Blockchain
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 border-indigo-200 hover:bg-indigo-50"
                      onClick={() => window.open(getStorageUrl(capsule.mediaUrl), '_blank')}
                    >
                      <Database className="w-4 h-4 mr-2" />
                      {getStorageType(capsule.mediaUrl) === 'arweave' 
                        ? 'View on Arweave' 
                        : 'View on IPFS'}
                    </Button>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      Polygon Amoy
                    </div>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <Database className="w-3 h-3" />
                      {getStorageType(capsule.mediaUrl) === 'arweave' 
                        ? 'Arweave Storage' 
                        : 'IPFS Storage'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  // Add view mode controls component
  const ViewControls = () => (
    <div className="flex items-center gap-2 mb-6">
      <Button
        variant={viewMode === 'grid' ? 'default' : 'outline'}
        size="sm"
        onClick={() => setViewMode('grid')}
        className={cn(
          "flex items-center gap-2",
          viewMode === 'grid' && "bg-gradient-to-r from-indigo-500 to-purple-500"
        )}
      >
        <LayoutGrid className="w-4 h-4" />
        Grid View
      </Button>
      <Button
        variant={viewMode === 'showcase' ? 'default' : 'outline'}
        size="sm"
        onClick={() => setViewMode('showcase')}
        className={cn(
          "flex items-center gap-2",
          viewMode === 'showcase' && "bg-gradient-to-r from-indigo-500 to-purple-500"
        )}
      >
        <Layout className="w-4 h-4" />
        Showcase
      </Button>
      <Button
        variant={viewMode === 'timeline' ? 'default' : 'outline'}
        size="sm"
        onClick={() => setViewMode('timeline')}
        className={cn(
          "flex items-center gap-2",
          viewMode === 'timeline' && "bg-gradient-to-r from-indigo-500 to-purple-500"
        )}
      >
        <Clock className="w-4 h-4" />
        Timeline
      </Button>
    </div>
  );

  // Add showcase view component
  const ShowcaseView = () => (
    <div className="space-y-12">
      {capsules.map((capsule, index) => (
        <motion.div
          key={capsule.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="flex flex-col md:flex-row gap-8 p-6 bg-white rounded-2xl shadow-lg"
        >
          {/* Media Side */}
          <div className="md:w-1/2">
            <div className="aspect-square relative rounded-xl overflow-hidden">
              <Image
                src={capsule.mediaUrl}
                alt={capsule.title}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
            </div>
          </div>

          {/* Content Side */}
          <div className="md:w-1/2 space-y-6">
            <div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                {capsule.title}
              </h3>
              <p className="mt-2 text-gray-600 leading-relaxed">
                {capsule.description}
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 rounded-lg">
                  <Calendar className="w-5 h-5 text-indigo-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Created on</p>
                  <p className="font-medium text-gray-900">
                    {new Date(capsule.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-50 rounded-lg">
                  <Shield className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Token ID</p>
                  <p className="font-medium text-gray-900">#{capsule.id}</p>
                </div>
              </div>
            </div>

            <Button
              className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white"
              onClick={() => setSelectedCapsule(capsule)}
            >
              View Details
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </motion.div>
      ))}
    </div>
  );

  // Modify the main content rendering
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            <p className="text-sm text-gray-500">Loading your NFT capsules...</p>
          </div>
        </div>
      );
    }

    switch (viewMode) {
      case 'showcase':
        return <ShowcaseView />;
      case 'timeline':
        return (
          <div className="max-w-4xl mx-auto px-4">
            {/* Timeline Header */}
            <div className="mb-8 text-center">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                Memory Timeline
              </h3>
              <p className="text-sm text-gray-500 mt-2">
                Journey through your preserved memories
              </p>
            </div>

            {/* Timeline Container */}
            <div className="relative">
              {/* Vertical Line */}
              <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-gradient-to-b from-indigo-500 to-purple-500 opacity-20" />

              {capsules.map((capsule, index) => (
                <motion.div
                  key={capsule.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`relative flex items-center mb-12 ${
                    index % 2 === 0 ? 'justify-start' : 'justify-end'
                  }`}
                >
                  {/* Timeline Node */}
                  <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4">
                    <div className="w-full h-full rounded-full bg-white border-2 border-indigo-500 shadow-lg" />
                    <div className="absolute w-full h-full rounded-full bg-indigo-500 animate-ping opacity-20" />
                  </div>

                  {/* Content Card */}
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className={`w-[calc(50%-2rem)] ${
                      index % 2 === 0 ? 'pr-8' : 'pl-8'
                    }`}
                  >
                    <div 
                      onClick={() => setSelectedCapsule(capsule)}
                      className="group cursor-pointer"
                    >
                      <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-indigo-50">
                        {/* Media Preview */}
                        <div className="relative aspect-video w-full overflow-hidden">
                          <Image
                            src={capsule.mediaUrl}
                            alt={capsule.title}
                            fill
                            className="object-cover transform group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/10 to-transparent" />
                          
                          {/* Date Badge */}
                          <div className="absolute top-4 right-4">
                            <div className="px-3 py-1.5 rounded-full text-xs font-medium bg-white/95 text-gray-700 shadow-sm backdrop-blur-sm border border-gray-100/50 flex items-center gap-1.5">
                              <Calendar className="w-3 h-3" />
                              {new Date(capsule.date).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </div>
                          </div>

                          {/* Type Badge */}
                          <div className="absolute top-4 left-4">
                            <div className="px-3 py-1.5 rounded-full text-xs font-medium bg-white/95 text-gray-700 shadow-sm backdrop-blur-sm border border-gray-100/50 flex items-center gap-1.5">
                              {capsule.type === "image" && <ImageIcon className="w-3 h-3" />}
                              {capsule.type === "video" && <Film className="w-3 h-3" />}
                              {capsule.type === "audio" && <Music className="w-3 h-3" />}
                              {capsule.type === "document" && <FileText className="w-3 h-3" />}
                              {capsule.type.charAt(0).toUpperCase() + capsule.type.slice(1)}
                            </div>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="p-5">
                          <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                            {capsule.title}
                          </h3>
                          <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                            {capsule.description}
                          </p>

                          {/* Footer */}
                          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                            {/* Status */}
                            <div className="flex items-center gap-2">
                              <div className={cn(
                                "w-2 h-2 rounded-full",
                                capsule.status === "minted" ? "bg-green-500" : "bg-amber-500"
                              )} />
                              <span className="text-xs font-medium text-gray-600 capitalize">
                                {capsule.status}
                              </span>
                            </div>

                            {/* View Details */}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                            >
                              View Details
                              <ArrowRight className="w-3 h-3 ml-1" />
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Connection Line */}
                      <div 
                        className={cn(
                          "absolute top-1/2 w-8 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500",
                          index % 2 === 0 ? "right-0 translate-x-full" : "left-0 -translate-x-full"
                        )}
                      />
                    </div>
                  </motion.div>
                </motion.div>
              ))}

              {capsules.length === 0 && (
                <div className="text-center py-20">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-indigo-50 flex items-center justify-center">
                    <Clock className="w-10 h-10 text-indigo-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No memories yet</h3>
                  <p className="text-sm text-gray-500">
                    Start preserving your family history by creating your first NFT
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      default:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-[1400px] mx-auto">
            {capsules.map((capsule) => (
              <Card 
                key={capsule.id} 
                className="group relative overflow-hidden rounded-xl bg-white border-0 shadow-lg shadow-indigo-100/10 hover:shadow-xl hover:shadow-indigo-200/20 transition-all duration-300 cursor-pointer"
                onClick={() => setSelectedCapsule(capsule)}
              >
                {/* Media Container with Gradient Overlay */}
                <div className="aspect-square relative overflow-hidden rounded-t-xl">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/10 to-transparent z-10" />
                  <Image
                    src={capsule.mediaUrl}
                    alt={capsule.title}
                    fill
                    className="object-cover transform group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {/* Status Badge - Updated styling */}
                  <div className="absolute top-4 right-4 z-20">
                    <div className={cn(
                      "px-4 py-2 rounded-full text-xs font-medium backdrop-blur-md transition-colors duration-200",
                      capsule.status === "minted" 
                        ? "bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-white border border-white/20" 
                        : capsule.status === "minting" 
                        ? "bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-white border border-white/20"
                        : "bg-white/90 text-gray-700 border border-gray-200/20"
                    )}>
                      <div className="flex items-center gap-2">
                        {capsule.status === "minted" && <Lock className="w-3.5 h-3.5" />}
                        {capsule.status === "minting" && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        {capsule.status === "draft" && <FileText className="w-3.5 h-3.5" />}
                        {capsule.status.charAt(0).toUpperCase() + capsule.status.slice(1)}
                      </div>
                    </div>
                  </div>

                  {/* Type Badge - Updated styling */}
                  <div className="absolute top-4 left-4 z-20">
                    <div className="px-4 py-2 rounded-full text-xs font-medium bg-white/95 text-gray-700 shadow-lg backdrop-blur-md border border-gray-100 flex items-center gap-2">
                      {capsule.type === "image" && <ImageIcon className="w-3.5 h-3.5" />}
                      {capsule.type === "video" && <Film className="w-3.5 h-3.5" />}
                      {capsule.type === "audio" && <Music className="w-3.5 h-3.5" />}
                      {capsule.type === "document" && <FileText className="w-3.5 h-3.5" />}
                      {capsule.type.charAt(0).toUpperCase() + capsule.type.slice(1)}
                    </div>
                  </div>
                </div>

                {/* Content - Updated styling */}
                <div className="p-6 space-y-4">
                  <div className="space-y-2">
                    <CardTitle className="text-xl font-bold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent line-clamp-1">
                      {capsule.title}
                    </CardTitle>
                    <CardDescription className="text-sm text-gray-600 line-clamp-2">
                      {capsule.description}
                    </CardDescription>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100">
                        <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                      </div>
                      {new Date(capsule.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="font-medium text-indigo-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      onClick={() => setSelectedCapsule(capsule)}
                    >
                      View Details
                      <ArrowRight className="w-4 h-4 ml-1.5" />
                    </Button>
                  </div>
                </div>

                {/* Hover Overlay - Updated styling */}
                <div className="absolute inset-0 bg-gradient-to-t from-indigo-500/5 via-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </Card>
            ))}
          </div>
        );
    }
  };

  // Add this new component for NFT type selection
  const NFTTypeSelector = () => (
    <div className="space-y-4 mb-6 border-b border-gray-100 pb-6">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold text-gray-900">NFT Type</Label>
        <span className="text-xs text-gray-500">Select minting process</span>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Button
          type="button"
          variant={!isMultiSig ? "default" : "outline"}
          className={cn(
            "relative flex flex-col items-center justify-center gap-3 p-6 h-auto group transition-all duration-300",
            !isMultiSig 
              ? "bg-white/80 hover:bg-white shadow-lg hover:shadow-xl backdrop-blur-sm hover:scale-[1.02] ring-1 ring-black/5" 
              : "bg-gradient-to-br from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-lg hover:shadow-indigo-500/25 hover:scale-[1.02]"
          )}
          onClick={() => setIsMultiSig(false)}
        >
          <div className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110",
            !isMultiSig 
              ? "bg-gradient-to-br from-indigo-100 to-purple-100 shadow-inner" 
              : "bg-white/20 backdrop-blur-sm"
          )}>
            <Lock className={cn(
              "h-6 w-6 transition-colors duration-300",
              !isMultiSig ? "text-indigo-600" : "text-white"
            )} />
          </div>
          <div className="text-center relative z-10">
            <div className={cn(
              "font-medium mb-1 transition-colors duration-300",
              !isMultiSig 
                ? "text-gray-900 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent" 
                : "text-white"
            )}>Standard NFT</div>
            <div className={cn(
              "text-xs transition-colors duration-300",
              !isMultiSig 
                ? "text-gray-500" 
                : "text-white/90"
            )}>Direct minting process</div>
          </div>
          <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </Button>

        <Button
          type="button"
          variant={isMultiSig ? "default" : "outline"}
          className={cn(
            "relative flex flex-col items-center justify-center gap-3 p-6 h-auto group transition-all duration-300",
            isMultiSig 
              ? "bg-white/80 hover:bg-white shadow-lg hover:shadow-xl backdrop-blur-sm hover:scale-[1.02] ring-1 ring-black/5" 
              : "bg-gradient-to-br from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-lg hover:shadow-purple-500/25 hover:scale-[1.02]"
          )}
          onClick={() => setIsMultiSig(true)}
        >
          <div className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110",
            isMultiSig 
              ? "bg-gradient-to-br from-purple-100 to-indigo-100 shadow-inner" 
              : "bg-white/20 backdrop-blur-sm"
          )}>
            <Shield className={cn(
              "h-6 w-6 transition-colors duration-300",
              isMultiSig ? "text-purple-600" : "text-white"
            )} />
          </div>
          <div className="text-center relative z-10">
            <div className={cn(
              "font-medium mb-1 transition-colors duration-300",
              isMultiSig 
                ? "text-gray-900 bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent" 
                : "text-white"
            )}>Multi-Sig NFT</div>
            <div className={cn(
              "text-xs transition-colors duration-300",
              isMultiSig 
                ? "text-gray-500" 
                : "text-white/90"
            )}>Requires validator approval</div>
          </div>
          <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </Button>
      </div>
    </div>
  );

  // Add Validator Section Component
  const ValidatorSection = () => (
    <div className="space-y-4 mb-6">
      <div className="flex items-center justify-between">
        <div>
          <Label className="text-base font-semibold text-gray-900">Validators</Label>
          <p className="text-sm text-gray-500 mt-1">Add addresses that need to approve this NFT</p>
        </div>
        <Button 
          variant="outline" 
          onClick={() => setValidators([...validators, { address: '' }])}
          disabled={validators.length >= 5}
          className={cn(
            "bg-white border-2 text-gray-900 hover:bg-purple-50/50",
            validators.length >= 5 
              ? "border-gray-200 text-gray-400" 
              : "border-purple-200 text-purple-600 hover:border-purple-300"
          )}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Validator
        </Button>
      </div>
      
      <div className="space-y-3">
        {validators.map((validator, index) => (
          <div 
            key={index} 
            className="flex gap-2 items-center bg-white rounded-xl p-3 border-2 border-indigo-100 shadow-sm hover:border-indigo-200 transition-colors"
          >
            <div className="flex-1 space-y-1">
              <Label className="text-xs text-indigo-600 font-medium">Validator {index + 1}</Label>
              <div className="relative">
                <Input
                  placeholder="Enter wallet address"
                  value={validator.address}
                  onChange={(e) => {
                    const newValidators = [...validators];
                    newValidators[index].address = e.target.value;
                    setValidators(newValidators);
                  }}
                  className="border-gray-200 text-gray-900 bg-gray-50/50 focus:border-indigo-500 focus:ring-indigo-500 pl-9"
                />
                <Shield className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={() => {
                const newValidators = validators.filter((_, i) => i !== index);
                setValidators(newValidators);
              }}
              className="h-full aspect-square p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        ))}

        {validators.length === 0 && (
          <div className="text-center py-8 px-4 border-2 border-dashed border-purple-200 rounded-xl bg-purple-50/30">
            <Shield className="w-12 h-12 mx-auto text-purple-400 mb-3" />
            <p className="text-sm font-medium text-purple-900">No validators added yet</p>
            <p className="text-xs text-purple-600 mt-1">Add at least 3 validators to proceed</p>
          </div>
        )}

        {validators.length > 0 && validators.length < 2 && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 border-2 border-amber-200">
            <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <p className="text-sm font-medium text-amber-800">
              Add {2 - validators.length} more validator{2 - validators.length > 1 ? 's' : ''} to proceed
              <span className="text-xs text-amber-600 block mt-1">
                (You are already set as the first validator)
              </span>
            </p>
          </div>
        )}

        {validators.length >= 2 && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 border-2 border-green-200">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <p className="text-sm font-medium text-green-800">
              All validators added successfully (you + {validators.length} more)
            </p>
          </div>
        )}
      </div>
    </div>
  );

  // Add this function before handleCreateNFT

  const validateNFTParameters = (params: {
    title: string;
    description: string;
    mediaUrl: string;
    mediaType: string;
    format: string;
    language: string;
    creator_name: string;
    creatorRole: string;
    artifactDate: number;
    subjects: string[];
    originalSource: string;
    accessRights: string;
    contentHash: string;
  }) => {
    // Check for empty strings
    const stringFields = ['title', 'description', 'mediaUrl', 'mediaType', 'format', 'language', 'creator_name', 'creatorRole', 'originalSource', 'accessRights'] as const;
    for (const field of stringFields) {
      if (!params[field]) {
        throw new Error(`${field} cannot be empty`);
      }
    }

    // Check subjects array
    if (!Array.isArray(params.subjects)) {
      throw new Error('subjects must be an array');
    }

    // Check date
    if (!params.artifactDate || isNaN(params.artifactDate)) {
      throw new Error('Invalid artifact date');
    }

    // Check content hash
    if (!params.contentHash || params.contentHash.length !== 66 || !params.contentHash.startsWith('0x')) {
      throw new Error('Invalid content hash');
    }

    return true;
  };

  // Update the beginning of the multi-sig section in handleCreateNFT:
  const handleCreateNFT = async () => {  // Add async here
    if (!selectedFile || !title || !description) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Since you're already a validator, we only need 2 more
    if (isMultiSig && validators.length < 2) {
      toast.error("Please add 2 more validators (you are already the first validator)");
      return;
    }

    try {
      setIsUploading(true);

      if (isMultiSig) {
        try {
          // Upload to Arweave first
          if (!selectedFile) {
            throw new Error('No file selected');
          }

          const uploadToastId = toast.loading('Uploading to Arweave...');
          const { arweaveUrl, arweaveId, storage } = await uploadFileToArweave(selectedFile);
          toast.dismiss(uploadToastId);

          // Create multi-sig NFT request
          const mediaType = selectedFile.type.split('/')[0];
          const fileFormat = selectedFile.type.split('/')[1];
          const timestamp = Math.floor((artifactDate?.getTime() || Date.now()) / 1000);
          const contentHash = ethers.keccak256(ethers.toUtf8Bytes(arweaveUrl));

          const nftParams = {
            tokenURI: arweaveUrl,
          title,
          description,
            mediaUrl: arweaveUrl,
          mediaType,
            format: fileFormat,
          language,
            creator_name: userDetails.name,
            creatorRole: userDetails.familyRole,
            artifactDate: timestamp,
            subjects: subjects || [],
            originalSource: originalSource || '',
            accessRights: accessRights || 'Family Members',
            contentHash
          };

          console.log('Creating multi-sig NFT request with params:', nftParams);

          try {
            // Validate parameters
            validateNFTParameters(nftParams);

            // Get gas estimate
            const contract = await getContract('MultiSigLineage');
            const gasEstimate = await contract.createNFTRequest.estimateGas(
              arweaveUrl,                // tokenURI
              title,                     // title
              description,               // description
              arweaveUrl,                // mediaUrl
              mediaType,                 // mediaType
              fileFormat,                // format
              language || 'English',     // language
              userDetails.name,          // creator_name
              userDetails.familyRole,    // creatorRole
              timestamp,                 // artifactDate
              subjects || [],            // subjects array
              originalSource || '',      // originalSource
              accessRights || 'Family Members', // accessRights
              contentHash                // contentHash
            );

            // Add 20% buffer to gas estimate
            const gasLimit = Math.floor(Number(gasEstimate) * 1.2);

            // Create the NFT request with optimized gas
            const transaction = await contract.createNFTRequest(
              arweaveUrl,                // tokenURI
              title,                     // title
              description,               // description
              arweaveUrl,                // mediaUrl
              mediaType,                 // mediaType
              fileFormat,                // format
              language || 'English',     // language
              userDetails.name,          // creator_name
              userDetails.familyRole,    // creatorRole
              timestamp,                 // artifactDate
              subjects || [],            // subjects array
              originalSource || '',      // originalSource
              accessRights || 'Family Members', // accessRights
              contentHash,  
              // @ts-ignore
              { gasLimit }              // Transaction options with optimized gas
            );

            console.log('Transaction submitted:', transaction.hash);
            
            // Wait for transaction confirmation
            const receipt = await transaction.wait();
            console.log('Transaction receipt:', receipt);

            if (!receipt.status) {
              throw new Error('Transaction failed');
            }

            // Get the request ID from the event
            const event = receipt.logs.find(
              (log: any) => log.fragment?.name === 'NFTRequestCreated'
            );

            if (event) {
              const requestId = event.args[0];
              console.log('NFT Request created with ID:', requestId.toString());
            }

            toast.success('Multi-sig NFT request created! Waiting for validation...');
            
            // Update UI state
            const newNFT: NFTCapsule = {
              id: Date.now().toString(), // Temporary ID until minted
              title,
              description,
              mediaUrl: arweaveUrl,
              type: mediaType as "image" | "video" | "audio" | "document",
              status: "pending",
              date: new Date().toISOString(),
              format: fileFormat,
              language,
              creator: userDetails.name,
              creatorRole: userDetails.familyRole,
          subjects,
          originalSource,
          accessRights,
          contentHash,
              contractType: 'multisig',
              validationCount: 0,
              requiredValidations: 3
            };

            setCapsules(prev => [newNFT, ...prev]);
            setIsCreateDialogOpen(false);
            resetForm();

          } catch (error: any) {
            console.error('Transaction failed:', error);
            toast.error(`Failed to create multi-sig NFT: ${error.message}`);
            throw error;
          }
        } catch (error: any) {
          console.error('Error in multi-sig NFT creation:', error);
          toast.error(error.message || 'Failed to create multi-sig NFT');
          throw error;
        }
      } else {
        // Standard NFT minting
        const mediaType = selectedFile.type.startsWith('image/') 
          ? 'image' 
          : selectedFile.type.startsWith('video/') 
            ? 'video' 
            : selectedFile.type.startsWith('audio/') 
              ? 'audio' 
              : 'document';

        const fileFormat = selectedFile.type.split('/')[1];
        const timestamp = Math.floor((artifactDate?.getTime() || Date.now()) / 1000);
        const contentHash = ethers.keccak256(ethers.toUtf8Bytes(selectedFile.name));

        // First upload to Arweave
        console.log('Uploading to Arweave...');
        const uploadToastId = toast.loading('Uploading file to storage...');
        const { arweaveUrl } = await uploadFileToArweave(selectedFile);
        toast.dismiss(uploadToastId);
        console.log('File uploaded:', { arweaveUrl });

        await mintNFTCapsule(
          walletAddress!, // account
          '', // tokenURI (will be set inside mintNFTCapsule)
          title,
          description,
          arweaveUrl, // mainFileUrl - now passing the Arweave URL
          mediaType,
          fileFormat,
          language || 'English',
          {
            name: userDetails.name,
            familyRole: userDetails.familyRole
          },
          timestamp,
          subjects || [],
          originalSource || '',
          accessRights || 'Family Members',
          contentHash
        );
      }

      setIsCreateDialogOpen(false);
      resetForm();
    } catch (error: any) {
      console.error('Error creating NFT:', error);
      toast.error(`Failed to create NFT: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setSelectedFile(null);
    setPreviewUrl(null);
    setValidators([]);
    setNftType('standard');
    setIsMultiSig(false);
    setArtifactDate(null);
    setFormat('');
    setLanguage('English');
    setSubjects([]);
    setOriginalSource('');
    setAccessRights('Family Members');
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('audio/')) return <Music className="w-16 h-16 text-indigo-400" />;
    if (fileType.startsWith('video/')) return <Film className="w-16 h-16 text-indigo-400" />;
    if (fileType.startsWith('application/pdf')) return <FileText className="w-16 h-16 text-indigo-400" />;
    return <FileText className="w-16 h-16 text-indigo-400" />;
  };

  const renderPreview = () => {
    if (!selectedFile) return null;

    if (customPreviewUrl) {
      return (
        <div className="relative aspect-square w-full max-w-[300px] mx-auto">
          <Image
            src={customPreviewUrl}
            alt="Custom Preview"
            fill
            className="object-cover rounded-lg"
          />
          <button
            onClick={() => {
              setCustomPreviewUrl(null);
              setCustomPreviewFile(null);
            }}
            className="absolute -top-2 -right-2 p-1.5 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      );
    }

    if (selectedFile.type.startsWith('image/')) {
      return (
        <div className="relative aspect-square w-full max-w-[300px] mx-auto">
          <Image
            src={previewUrl!}
            alt="Preview"
            fill
            className="object-cover rounded-lg"
          />
          <button
            onClick={() => {
              setSelectedFile(null);
              setPreviewUrl(null);
            }}
            className="absolute -top-2 -right-2 p-1.5 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      );
    }

    return (
      <div className="relative aspect-square w-full max-w-[300px] mx-auto">
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg border-2 border-dashed border-indigo-200">
          {getFileIcon(selectedFile.type)}
          <p className="mt-4 text-sm text-gray-600">{selectedFile.name}</p>
          <div className="mt-4 space-y-2">
            <p className="text-xs text-gray-500">Add a custom preview image (optional)</p>
            <Input
              type="file"
              className="hidden"
              onChange={handleCustomPreviewSelect}
              accept="image/*"
              id="custom-preview"
            />
            <Button
              variant="outline"
              onClick={() => document.getElementById("custom-preview")?.click()}
              className="text-xs border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50"
            >
              Upload Preview Image
            </Button>
          </div>
          <button
            onClick={() => {
              setSelectedFile(null);
              setPreviewUrl(null);
              setCustomPreviewFile(null);
              setCustomPreviewUrl(null);
            }}
            className="absolute -top-2 -right-2 p-1.5 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      <DashboardSidebar
        activePage="legacyNFT"
        onNavigate={handleNavigation}
        userName={userDetails.name}
        userAvatar={userDetails.avatar}
        rewardPoints={userDetails.rewardPoints}
      />

      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={100}>
          <div className="flex-1 flex flex-col h-screen overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-zinc-200">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-semibold text-zinc-800">
                    Legacy NFT Capsules
                  </h1>
                  <p className="text-sm text-zinc-500">
                    Preserve your family memories as unique digital collectibles
                  </p>
                </div>
                <Button 
                  className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90 transition-all"
                  onClick={() => setIsCreateDialogOpen(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create NFT Capsule
                </Button>
              </div>
              
              {/* Network Information Banner */}
              <div className="mt-4 p-4 bg-gradient-to-r from-indigo-50 via-purple-50 to-indigo-50 rounded-xl border border-indigo-100">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-white/80 rounded-lg">
                    <Shield className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-indigo-900">Available Networks</h3>
                    <p className="mt-1 text-sm text-indigo-700/90">
                      Preserve your legacy permanently on either Polygon Mainnet for maximum security, 
                      or Polygon Amoy Testnet for testing. Your wallet will guide you through 
                      connecting to your preferred network.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Add ViewControls before main content */}
            <div className="px-6 pt-4">
              <ViewControls />
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto p-6">
              {renderContent()}
            </div>
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle />

        <ResizablePanel
     defaultSize={0} 
     minSize={0} 
     maxSize={0}
     className="md:min-w-[25%] md:max-w-[30%]"        
        
        
        >
          <RightDashboard
            userName={userDetails.name}
            userAvatar={userDetails.avatar}
            userRole={userDetails.familyRole}
            familyMemberCount={0}
            onInvite={() => {}}
            onSendMessage={() => {}}
          />
        </ResizablePanel>
      </ResizablePanelGroup>

      {selectedCapsule && (
        <NFTDetailsDialog 
          capsule={selectedCapsule} 
          onClose={() => setSelectedCapsule(null)} 
        />
      )}

      {/* Add Create NFT Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
      <DialogContent className="sm:max-w-[800px] md:max-w-[90vw] lg:max-w-[800px] bg-white border-0 p-0 max-h-[90vh] w-[95vw] overflow-hidden flex flex-col">
                    {/* Top Decorative Banner */}
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 w-full flex-shrink-0" />
                    
                    {/* Header Section - Fixed */}
                    <div className="p-4 sm:p-6 border-b border-gray-100 flex-shrink-0">
                      <button
                        onClick={() => {
                          setSelectedFile(null);
                          setPreviewUrl(null);
                        }}
                        className="absolute right-4 top-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
                      >
                        <X className="h-4 w-4 text-gray-500" />
                      </button>

                      <DialogHeader className="mb-2">
                        <div className="text-center space-y-2">
                          <DialogTitle className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                            Create Legacy NFT Capsule
                          </DialogTitle>
                          <DialogDescription className="text-sm sm:text-base text-gray-600">
                            Preserve your cherished family memories forever on the blockchain
                          </DialogDescription>
                        </div>
                      </DialogHeader>
                    </div>

                    {/* Scrollable Content */}
                    <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 md:gap-8 max-w-[1200px] mx-auto">
                        {/* Left Column - Upload and Preview */}
                        <div className="space-y-6">
                          <div 
                            className={cn(
                              "border-2 border-dashed rounded-xl p-4 text-center transition-all",
                              isDragging 
                                ? "border-indigo-500 bg-indigo-50/80" 
                                : "border-gray-200 hover:border-indigo-500/50 hover:bg-indigo-50/50"
                            )}
                            onDragEnter={handleDragEnter}
                            onDragLeave={handleDragLeave}
                            onDragOver={handleDragOver}
                            onDrop={handleDrop}
                          >
                            {selectedFile ? (
                              renderPreview()
                            ) : (
                              <div className="space-y-3">
                                <div className={cn(
                                  "mx-auto w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300",
                                  isDragging
                                    ? "bg-indigo-100 scale-110"
                                    : "bg-gradient-to-r from-indigo-500/10 to-purple-500/10"
                                )}>
                                  <Upload className={cn(
                                    "w-6 h-6 transition-all duration-300",
                                    isDragging ? "text-indigo-600" : "text-indigo-500"
                                  )} />
                                </div>
                                <div className="space-y-1">
                                  <p className={cn(
                                    "text-sm font-medium transition-colors duration-300",
                                    isDragging ? "text-indigo-600" : "text-gray-900"
                                  )}>
                                    {isDragging ? 'Drop your file here' : 'Drop your media here or browse'}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    Support for images, videos, audio, and documents
                                  </p>
                                </div>
                                <Input
                                  type="file"
                                  className="hidden"
                                  onChange={handleFileSelect}
                                  accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
                                  id="nft-media"
                                />
                                <Button
                                  variant="outline"
                                  onClick={() => document.getElementById("nft-media")?.click()}
                                  className="border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50"
                                >
                                  Choose File
                                </Button>
                              </div>
                            )}
                          </div>

                          {/* Info Card */}
                          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-100">
                            <h4 className="text-sm font-semibold text-indigo-900 mb-4 flex items-center gap-2">
                              <Info className="w-4 h-4" />
                              NFT Capsule includes
                            </h4>
                            <ul className="space-y-3">
                              {[
                                'Permanent blockchain storage',
                                'High-resolution media support',
                                'Detailed memory description',
                                'Timestamp certification',
                              ].map((feature, index) => (
                                <li key={index} className="flex items-center gap-3 text-sm text-indigo-700">
                                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100">
                                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                                  </div>
                                  {feature}
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Join For Your Ancestors Section */}
                          <div className="relative mt-6">
                            {/* Purple Gradient Background */}
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 to-purple-900 rounded-2xl overflow-hidden">
                              {/* Stars Effect */}
                              <div className="absolute inset-0" style={{
                                backgroundImage: 'radial-gradient(circle at center, white 0.5px, transparent 0.5px)',
                                backgroundSize: '20px 20px'
                              }} />
                              
                              {/* Diagonal Lines */}
                              <div className="absolute inset-0" style={{
                                backgroundImage: 'linear-gradient(45deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
                                backgroundSize: '30px 30px'
                              }} />
                            </div>

                            {/* Content */}
                            <div className="relative p-6 text-center">
                              {/* Icon */}
                              <div className="w-16 h-16 mx-auto mb-4">
                                <div className="w-full h-full bg-white/10 rounded-full p-3">
                                  <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    className="w-full h-full text-white"
                                    stroke="currentColor"
                                  >
                                    <path
                                      d="M12 4L10.1314 9.67647L4 9.67647L9.00168 13.3235L7 19L12 15.3529L17 19L14.9983 13.3235L20 9.67647L13.8686 9.67647L12 4Z"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                </div>
                              </div>

                              {/* Text */}
                              <h3 className="text-xl font-semibold text-white mb-2">
                                Join For Your Ancestors
                              </h3>
                              <p className="text-purple-100/80 text-sm mb-4">
                                Preserve and honor your family's legacy through digital artifacts
                              </p>

                              {/* Decorative Elements */}
                              <div className="absolute -left-2 -bottom-2 w-16 h-16 bg-purple-400/10 rounded-br-3xl" />
                              <div className="absolute -right-2 -top-2 w-16 h-16 bg-indigo-400/10 rounded-tl-3xl" />
                            </div>
                          </div>
                        </div>

                        {/* Right Column - Form Fields */}
                        <div className="space-y-6">
                          <NFTTypeSelector />
                          {isMultiSig && <ValidatorSection />}
                          <div className="space-y-4">
                            <div>
                              <Label htmlFor="title" className="text-sm font-medium text-gray-900">
                                Title your memory
                              </Label>
                              <Input
                                id="title"
                                placeholder="e.g., Grandma's 90th Birthday"
                                className="mt-1.5 border-gray-200 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                              />
                            </div>
                            <div>
                              <Label htmlFor="description" className="text-sm font-medium text-gray-900">
                                Tell the story
                              </Label>
                              <textarea
                                id="description"
                                className="w-full min-h-[150px] mt-1.5 p-3 rounded-md border border-gray-200 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500"
                                placeholder="Share the story behind this memory..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                              />
                            </div>

                            {/* Date Fields */}
                            <div className="space-y-4 pt-4 border-t border-gray-100">
                              {/* Current Timestamp Display */}
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Calendar className="w-4 h-4 text-indigo-500" />
                                <span>Current Date: {new Date().toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}</span>
                              </div>

                              {/* Optional Artifact Creation Date */}
                              <div>
                                <Label 
                                  htmlFor="artifactDate" 
                                  className="text-sm font-medium text-gray-900 flex items-center gap-2"
                                >
                                  Original artifact date
                                  <span className="text-xs text-gray-500">(optional)</span>
                                </Label>
                                <div className="mt-1.5 relative">
                                  <div className="relative">
                                    <DatePicker
                                      selected={artifactDate}
                                      onChange={(date: Date | null) => setArtifactDate(date)}
                                      showTimeSelect
                                      timeFormat="HH:mm"
                                      timeIntervals={15}
                                      dateFormat="MMMM d, yyyy h:mm aa"
                                      placeholderText="Select date and time"
                                      className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500"
                                      calendarClassName="bg-white shadow-xl border border-gray-100 rounded-lg"
                                      customInput={
                                        <div className="relative flex items-center">
                                          <Input
                                            value={artifactDate ? artifactDate.toLocaleDateString('en-US', {
                                              year: 'numeric',
                                              month: 'long',
                                              day: 'numeric',
                                              hour: '2-digit',
                                              minute: '2-digit'
                                            }) : ''}
                                            placeholder="Select date and time"
                                            className="w-full pr-10 border-gray-200 bg-gray-50 text-gray-900 focus:border-indigo-500 focus:ring-indigo-500"
                                            readOnly
                                          />
                                          <Calendar className="absolute right-3 w-4 h-4 text-gray-500" />
                                        </div>
                                      }
                                    />
                                  </div>
                                </div>
                                <p className="mt-1 text-xs text-gray-500">
                                  Specify when this memory or artifact was originally created
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Historical Context Form Fields */}
                          <div className="space-y-6 pt-6 border-t border-gray-100">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg">
                                <FileText className="w-5 h-5 text-indigo-500" />
                              </div>
                              <div>
                                <h3 className="text-base font-semibold text-gray-900">Historical Context</h3>
                                <p className="text-sm text-gray-500">Add historical details to preserve context</p>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              {/* Format & Language Group */}
                              <div className="space-y-4">
                                <div>
                                  <Label htmlFor="format" className="text-sm font-medium flex items-center gap-2 text-gray-900">
                                    Format
                                    <span className="text-xs text-gray-400">(Detected)</span>
                                  </Label>
                                  <div className="relative mt-1.5">
                                    <Input
                                      id="format"
                                      value={format}
                                      onChange={(e) => setFormat(e.target.value)}
                                      placeholder="e.g., JPEG, MP4, PDF"
                                      className="pl-9 text-gray-900 bg-gray-50"
                                    />
                                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                                      <Database className="w-4 h-4 text-gray-400" />
                                    </div>
                                  </div>
                                </div>

                                <div>
                                  <Label htmlFor="language" className="text-sm font-medium text-gray-900">Language</Label>
                                  <div className="relative mt-1.5">
                                    <select
                                      id="language"
                                      value={language}
                                      onChange={(e) => setLanguage(e.target.value)}
                                      className="w-full pl-9 text-gray-900 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    >
                                      <option value="English">English</option>
                                      <option value="Spanish">Spanish</option>
                                      <option value="French">French</option>
                                      <option value="German">German</option>
                                      <option value="Italian">Italian</option>
                                      <option value="Portuguese">Portuguese</option>
                                      <option value="Chinese">Chinese</option>
                                      <option value="Japanese">Japanese</option>
                                    </select>
                                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                                      <Globe className="w-4 h-4 text-gray-400" />
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Original Source & Access Rights Group */}
                              <div className="space-y-4">
                                <div>
                                  <Label htmlFor="originalSource" className="text-sm font-medium text-gray-900 ">Original Source</Label>
                                  <div className="relative mt-1.5">
                                    <Input
                                      id="originalSource"
                                      value={originalSource}
                                      onChange={(e) => setOriginalSource(e.target.value)}
                                      placeholder="e.g., Family Album, Oral Interview"
                                      className="pl-9 text-gray-900 bg-gray-50"
                                    />
                                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                                      <BookOpen className="w-4 h-4 text-gray-400" />
                                    </div>
                                  </div>
                                </div>

                                <div>
                                  <Label htmlFor="accessRights" className="text-sm font-medium text-gray-900">Access Rights</Label>
                                  <div className="relative mt-1.5">
                                    <select
                                      id="accessRights"
                                      value={accessRights}
                                      onChange={(e) => setAccessRights(e.target.value)}
                                      className="w-full pl-9 text-gray-900 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    >
                                      <option value="Family Members">Family Members Only</option>
                                      <option value="Extended Family">Extended Family</option>
                                      <option value="Public">Public</option>
                                      <option value="Inheritors">Specified Inheritors Only</option>
                                    </select>
                                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                                      <Lock className="w-4 h-4 text-gray-400" />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Subjects/Tags Section */}
                            <div className="space-y-3 pt-4">
                              <Label htmlFor="subjects" className="text-sm font-medium flex items-center justify-between">
                                <span>Historical Tags</span>
                                <span className="text-xs text-gray-400">Add relevant historical context tags</span>
                              </Label>
                              <div className="flex gap-2">
                                <div className="relative flex-1">
                                  <Input
                                    id="subjects"
                                    value={subjectInput}
                                    onChange={(e) => setSubjectInput(e.target.value)}
                                    placeholder="e.g., War Stories, Civil Rights, Family History"
                                    className="pl-9 pr-24 bg-gray-50 text-gray-900"
                                    onKeyPress={(e) => {
                                      if (e.key === 'Enter' && subjectInput.trim()) {
                                        setSubjects([...subjects, subjectInput.trim()]);
                                        setSubjectInput('');
                                      }
                                    }}
                                  />
                                  <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                                    <Tag className="w-4 h-4 text-gray-400" />
                                  </div>
                                  <div className="absolute inset-y-0 right-2 flex items-center">
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => {
                                        if (subjectInput.trim()) {
                                          setSubjects([...subjects, subjectInput.trim()]);
                                          setSubjectInput('');
                                        }
                                      }}
                                      className="h-7 px-2 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                                    >
                                      Add Tag
                                    </Button>
                                  </div>
                                </div>
                              </div>

                              {subjects.length > 0 && (
                                <div className="flex flex-wrap gap-2 p-3 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 rounded-lg border border-indigo-100/50">
                                  {subjects.map((subject, index) => (
                                    <div
                                      key={index}
                                      className="px-2 py-1 bg-white text-indigo-600 rounded-full text-sm flex items-center gap-1.5 shadow-sm border border-indigo-100/50"
                                    >
                                      <Tag className="w-3 h-3" />
                                      {subject}
                                      <button
                                        onClick={() => setSubjects(subjects.filter((_, i) => i !== index))}
                                        className="hover:text-indigo-900 p-0.5 hover:bg-indigo-50 rounded-full transition-colors"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* Quick Tag Suggestions */}
                              <div className="flex flex-wrap gap-2 pt-2">
                                {[
                                  "Family History",
                                  "War Stories",
                                  "Civil Rights",
                                  "Immigration",
                                  "Cultural Heritage"
                                ].map((suggestion) => (
                                  <Button
                                    key={suggestion}
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      if (!subjects.includes(suggestion)) {
                                        setSubjects([...subjects, suggestion]);
                                      }
                                    }}
                                    className="h-7 px-2 text-gray-600 bg-white border-gray-200 hover:bg-gray-50"
                                    disabled={subjects.includes(suggestion)}
                                  >
                                    + {suggestion}
                                  </Button>
                                ))}
                              </div>
                            </div>

                            {/* Information Card */}
                            <div className="p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100/50 mt-6">
                              <div className="flex gap-3">
                                <div className="p-2 bg-white rounded-lg shadow-sm">
                                  <Shield className="w-5 h-5 text-indigo-500" />
                                </div>
                                <div className="space-y-1">
                                  <h4 className="text-sm font-medium text-gray-900">Historical Verification</h4>
                                  <p className="text-sm text-gray-600">
                                    All metadata is permanently stored on the blockchain and can be verified by family members and historians.
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-col gap-3 pt-4">
                            <DialogFooter>
                              <Button
                                onClick={handleCreateNFT}
                                disabled={!selectedFile || isUploading}
                                className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed py-4"
                              >
                                {isUploading ? (
                                  <span className="flex items-center justify-center gap-2">
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Minting...
                                  </span>
                                ) : (
                                  'Mint NFT'
                                )}
                              </Button>
                            </DialogFooter>
                            <Button
                              variant="outline"
                              className="w-full border-gray-200 hover:bg-gray-50"
                              onClick={() => {
                                setSelectedFile(null);
                                setPreviewUrl(null);
                              }}
                            >
                              Save as Draft
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </DialogContent>
      </Dialog>
    </div>
  );
} 