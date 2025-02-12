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
import NFTCapsuleImage from "@/public/dashboard/NFTCapsule.png";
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
  status: "draft" | "minting" | "minted";
  date: string;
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
}

export default function LegacyNFTPage() {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [capsules, setCapsules] = useState<NFTCapsule[]>([]);
 
  const [userDetails, setUserDetails] = useState<UserState>({
    name: "User",
    avatar: "/dashboard/avatar.jpeg",
    rewardPoints: 10,
    role: "member",
    familyRole: "Member",
    email: "",
    workspaces: []
  });
  const [artifactDate, setArtifactDate] = useState<Date | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [selectedCapsule, setSelectedCapsule] = useState<NFTCapsule | null>(null);
  const [isLoading, setIsLoading] = useState(false);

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
          workspaces: details.workspaces || []
        });


        // Log workspace information
        if (details.workspaces && details.workspaces.length > 0) {
          console.log("User's workspaces:", details.workspaces);
          const primaryWorkspace = details.workspaces[0]; // Assuming first workspace is primary
          console.log("Primary workspace:", primaryWorkspace);
        }
      } catch (error) {
        console.error('Error loading user details:', error);
      }
    };

    loadUserDetails();
  }, []);

  // Function to fetch NFTs for a wallet
  const fetchUserNFTs = async (address: string) => {
    try {
      setIsLoading(true);
      console.log('🔍 Starting NFT fetch for address:', address);
      
      let contract;
      try {
        contract = await getContract(false);
        
        // Get balance
        const balance = await contract.balanceOf(address);
        console.log('✅ NFT Balance:', balance);

        if (Number(balance) === 0) {
          console.log('No NFTs found for this address');
          setIsLoading(false);
          return;
        }

        // Array to store NFTs
        const nfts = [];
        
        // Iterate through potential token IDs
        for (let tokenId = 1; tokenId <= 100; tokenId++) {
          try {
            const owner = await contract.ownerOf(tokenId);
            if (owner.toLowerCase() === address.toLowerCase()) {
              const metadata = await contract.getNFTMetadata(tokenId);
              nfts.push({
                id: tokenId.toString(),
                title: metadata[0],
                description: metadata[1],
                mediaUrl: metadata[2],
                type: metadata[3],
                status: "minted",
                date: new Date(Number(metadata[4])).toISOString()
              });
            }
          } catch (error) {
            continue;
          }
        }
        
        if (nfts.length > 0) {
          console.log('✅ Successfully fetched NFTs:', nfts);
          setCapsules(nfts);
          setIsLoading(false);
          return;
        }
        
      } catch (error: any) {
        console.error('❌ Contract error:', error);
        console.log('Falling back to MongoDB...');
      }
      
      setIsLoading(false);
    } catch (error: any) {
      setIsLoading(false);
      console.error('❌ Fatal error in fetchUserNFTs:', error);
      toast.error(`Failed to load your NFTs: ${error.message}`);
    }
  };

  // Effect to handle wallet connection
  useEffect(() => {
    const checkWalletConnection = async () => {
      if (typeof window !== 'undefined' && window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            const address = accounts[0];
            setWalletAddress(address);
            await fetchUserNFTs(address);
          }
        } catch (error) {
          console.error('Error checking wallet connection:', error);
        }
      }
    };

    checkWalletConnection();

    // Listen for account changes
    if (typeof window !== 'undefined' && window.ethereum) {
      window.ethereum.on('accountsChanged', async (accounts: string[]) => {
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          await fetchUserNFTs(accounts[0]);
        } else {
          setWalletAddress(null);
          setCapsules([]);
        }
      });
    }

    return () => {
      // Cleanup listeners
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', () => {});
      }
    };
  }, []);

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
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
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
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
      } else {
        // You might want to add error handling here
        alert('File type not supported');
      }
    }
  };

  const handleNavigation = (page: string) => {
    router.push(`/app/${page}`);
  };

  const mintNFTCapsule = async (
    file: File,
    title: string,
    description: string,
    artifactDate: Date
  ) => {
    try {
      console.log('🚀 Starting NFT minting process...');
      console.log('File:', { name: file.name, type: file.type, size: file.size });
      console.log('Metadata:', { title, description, artifactDate: artifactDate.toISOString() });
      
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

      // 2. Upload the file to Arweave
      console.log('Step 2: Uploading file to Arweave');
      const uploadToastId = toast.loading('Uploading file to storage...');
      const { arweaveUrl, arweaveId, storage } = await uploadFileToArweave(file);
      toast.dismiss(uploadToastId);
      console.log('File uploaded:', { arweaveUrl, arweaveId, storage });
      
      // 3. Determine media type
      console.log('Step 3: Determining media type');
      const mediaType = file.type.startsWith('image/') 
        ? 'image' 
        : file.type.startsWith('video/') 
          ? 'video' 
          : file.type.startsWith('audio/') 
            ? 'audio' 
            : 'document';
      console.log('Media type determined:', mediaType);

      // 4. Create metadata
      console.log('Step 4: Creating metadata');
      const metadata = {
        name: title,
        description,
        image: arweaveUrl,
        external_url: arweaveUrl,
        animation_url: mediaType !== 'image' ? arweaveUrl : undefined,
        mediaType,
        artifactDate: artifactDate.getTime(),
        type: "LegacyNFT",
        version: "1.0",
        storage,
        creator: {
          email: userDetails.email,
          name: userDetails.name,
          familyRole: userDetails.familyRole,
          workspace: userDetails.workspaces?.[0] ? {
            id: userDetails.workspaces[0].workspaceId,
            entityId: userDetails.workspaces[0].entityId,
            entityName: userDetails.workspaces[0].entityName,
            role: userDetails.workspaces[0].role,
            type: userDetails.workspaces[0].type
          } : null
        },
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
            value: storage
          },
          {
            trait_type: "Creation Date",
            value: new Date().toISOString()
          },
          {
            trait_type: "Artifact Date",
            value: artifactDate.toISOString()
          },
          {
            trait_type: "Creator Role",
            value: userDetails.familyRole || "Member"
          },
          {
            trait_type: "Creator Email",
            value: userDetails.email || "Unknown"
          },
          {
            trait_type: "Workspace",
            value: userDetails.workspaces?.[0]?.entityName || "None"
          },
          {
            trait_type: "Workspace Entity ID",
            value: userDetails.workspaces?.[0]?.entityId || "None"
          }
        ]
      };
      console.log('Metadata created:', metadata);

      // 5. Upload metadata to Arweave
      console.log('Step 5: Uploading metadata to Arweave');
      const metadataToastId = toast.loading('Preparing metadata...');
      const { arweaveUrl: tokenURI, arweaveId: metadataId } = await uploadMetadataToArweave(metadata);
      toast.dismiss(metadataToastId);
      console.log('Metadata uploaded to Arweave:', { tokenURI, metadataId });

      // 6. Get contract with signer
      console.log('Step 6: Getting contract with signer');
      const contract = await getContract(true);
      console.log('Contract instance obtained');

      // 7. Mint NFT
      console.log('Step 7: Minting NFT');
      const mintToastId = toast.loading('Minting NFT...');
      console.log('Mint parameters:', {
        account,
        tokenURI,
        title: metadata.name,
        description: metadata.description,
        mediaUrl: metadata.image,
        mediaType: metadata.mediaType,
        artifactDate: metadata.artifactDate
      });
      
      const tx = await contract.mintNFT(
        account,
        tokenURI,
        metadata.name,
        metadata.description,
        metadata.image,
        metadata.mediaType,
        metadata.artifactDate
      );
      console.log('Mint transaction submitted:', tx.hash);

      // 8. Wait for transaction
      console.log('Step 8: Waiting for transaction confirmation');
      const confirmToastId = toast.loading('Confirming transaction...');
      const receipt = await tx.wait();
      toast.dismiss(confirmToastId);
      toast.dismiss(mintToastId);

      if (!receipt) {
        throw new Error('Failed to get transaction receipt');
      }
      console.log('Transaction confirmed:', receipt);
      
      // 9. Get token ID from event
      console.log('Step 9: Extracting token ID from event');
      const event = receipt.logs.find(
        (log: any) => log.fragment?.name === 'NFTMinted'
      ) as ethers.EventLog | undefined;
      
      if (!event || !event.args) {
        throw new Error('Failed to get NFTMinted event');
      }
      
      const tokenId = event.args[1];
      console.log('Token ID:', tokenId?.toString());

      // 10. Save NFT metadata to MongoDB
      console.log('Step 10: Saving NFT metadata to MongoDB');
      const response = await fetch(`/api/nft/${account}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          description,
          mediaUrl: metadata.image,
          mediaType,
          tokenId: tokenId.toString(),
          tokenURI,
          transactionHash: tx.hash,
          arweaveId,
          artifactDate: artifactDate.toISOString()
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`Failed to save NFT metadata: ${error.message}`);
      }

      const { nftId } = await response.json();
      console.log('NFT metadata saved:', nftId);

      // 11. Add to local state
      console.log('Step 11: Updating local state');
      setCapsules(prev => [...prev, {
        id: tokenId.toString(),
        title,
        description,
        mediaUrl: metadata.image,
        type: mediaType,
        status: 'minted',
        date: new Date().toISOString()
      }]);

      setIsUploading(false);
      console.log('✅ NFT minting process completed successfully!');
      toast.success('NFT minted successfully!', {
        description: 'Your memory has been preserved on the blockchain'
      });
      
      // Clear form
      setTitle('');
      setDescription('');
      setSelectedFile(null);
      setPreviewUrl(null);
      setArtifactDate(null);

    } catch (error: any) {
      console.error('❌ Error in minting process:', error);
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        data: error.data,
        stack: error.stack
      });
      setIsUploading(false);
      // Dismiss any remaining loading toasts
      toast.dismiss();
      toast.error(error.message || 'Failed to mint NFT');
    }
  };

  // Update the NFTDetailsDialog component
  const NFTDetailsDialog = ({ capsule, onClose }: { capsule: NFTCapsule, onClose: () => void }) => {
    const getExplorerUrl = (tokenId: string) => {
      const networkId = process.env.NEXT_PUBLIC_NETWORK_ID || '80002';
      const contractAddress = process.env.NEXT_PUBLIC_LINEAGE_NFT_ADDRESS || '0x306121D36cCFcDE9BecBc9C20323Ec793324ca0b';
      
      if (networkId === '80002') {
        return `https://amoy.polygonscan.com/token/${contractAddress}?a=${tokenId}`;
      }
      
      const networkPrefix = networkId === '137' ? '' : networkId === '80001' ? 'mumbai.' : 'amoy.';
      return `https://${networkPrefix}polygonscan.com/token/${contractAddress}?a=${tokenId}`;
    };

    const getArweaveUrl = (mediaUrl: string) => {
      // Extract Arweave transaction ID from the URL
      const txId = mediaUrl.split('/').pop();
      return `https://viewblock.io/arweave/tx/${txId}`;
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
                      onClick={() => window.open(getArweaveUrl(capsule.mediaUrl), '_blank')}
                    >
                      <Database className="w-4 h-4 mr-2" />
                      View on Arweave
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
                      Arweave Storage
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
                <Dialog>
                  <DialogTrigger asChild>
                    <Button 
                      className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90 transition-all"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create NFT Capsule
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[800px] bg-gradient-to-b from-white to-gray-50 border-0 p-0 overflow-hidden">
                    {/* Top Decorative Banner */}
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 w-full" />
                    
                    {/* Close Button */}
                    <button
                      onClick={() => {
                        setSelectedFile(null);
                        setPreviewUrl(null);
                      }}
                      className="absolute right-4 top-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
                    >
                      <X className="h-4 w-4 text-gray-500" />
                    </button>

                    <div className="p-6">
                      <DialogHeader className="space-y-6">
                        {/* Logo Container */}
                        <div className="flex justify-center w-full">
                          <div className="w-full max-w-[200px]">
                            <div className="relative">
                              {/* Decorative background glow */}
                              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 blur-2xl rounded-full" />
                              <div className="relative z-10 p-4">
                                {/* <Image
                                  src={NFTCapsuleImage}
                                  alt="NFT Capsule"
                                  width={60}
                                  height={60}
                                  className="w-full h-auto object-contain"
                                  priority
                                /> */}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Title & Description */}
                        <div className="space-y-2 text-center">
                          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                            Create Legacy NFT Capsule
                          </DialogTitle>
                          <DialogDescription className="text-gray-600 text-base max-w-sm mx-auto">
                            Preserve your cherished family memories forever on the blockchain
                          </DialogDescription>
                        </div>
                      </DialogHeader>

                      <div className="mt-8 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Left Column - Upload and Preview */}
                          <div className="space-y-4">
                            <div 
                              className={cn(
                                "relative group border-2 border-dashed rounded-xl p-6 transition-all duration-300",
                                isDragging 
                                  ? "border-indigo-500 bg-indigo-50/80" 
                                  : "border-gray-200 hover:border-indigo-500/50 hover:bg-indigo-50/50"
                              )}
                              onDragEnter={handleDragEnter}
                              onDragLeave={handleDragLeave}
                              onDragOver={handleDragOver}
                              onDrop={handleDrop}
                            >
                              {/* Animated background gradient */}
                              <div className="absolute inset-0 bg-gradient-to-r from-indigo-50/0 via-purple-50/10 to-indigo-50/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-xl" style={{ backgroundSize: '200% 100%', animation: 'shimmer 2s infinite' }} />
                              
                              {previewUrl ? (
                                <div className="relative aspect-square w-full max-w-[300px] mx-auto">
                                  <Image
                                    src={previewUrl}
                                    alt="Preview"
                                    fill
                                    className="object-cover rounded-lg shadow-lg"
                                  />
                                  <button
                                    onClick={() => {
                                      setSelectedFile(null);
                                      setPreviewUrl(null);
                                    }}
                                    className="absolute -top-2 -right-2 p-1.5 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors shadow-lg"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </div>
                              ) : (
                                <div className="space-y-4">
                                  <div className={cn(
                                    "mx-auto w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 backdrop-blur-sm",
                                    isDragging
                                      ? "bg-indigo-100 scale-110"
                                      : "bg-gradient-to-r from-indigo-500/10 to-purple-500/10"
                                  )}>
                                    <Upload className={cn(
                                      "w-8 h-8 transition-all duration-300",
                                      isDragging ? "text-indigo-600" : "text-indigo-500"
                                    )} />
                                  </div>
                                  <div className="space-y-2 text-center">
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
                                  <div className="flex justify-center">
                                    <Button
                                      variant="outline"
                                      onClick={() => document.getElementById("nft-media")?.click()}
                                      className="border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 transition-all duration-300"
                                    >
                                      Choose File
                                    </Button>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Info Card */}
                            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-100/50 backdrop-blur-sm">
                              <h4 className="text-sm font-semibold text-indigo-900 mb-4 flex items-center gap-2">
                                <div className="p-2 rounded-lg bg-indigo-100/50">
                                  <Info className="w-4 h-4 text-indigo-600" />
                                </div>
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
                                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100/50 backdrop-blur-sm">
                                      <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                                    </div>
                                    {feature}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* Right Column - Form Fields */}
                          <div className="space-y-6">
                            <div className="space-y-4">
                              <div>
                                <Label htmlFor="title" className="text-sm font-medium text-gray-900">
                                  Title your memory
                                </Label>
                                <Input
                                  id="title"
                                  placeholder="e.g., Grandma's 90th Birthday"
                                  className="mt-1.5 border-gray-200 bg-white/50 backdrop-blur-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500 transition-all duration-300"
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
                                  className="w-full min-h-[150px] mt-1.5 p-3 rounded-md border border-gray-200 bg-white/50 backdrop-blur-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500 transition-all duration-300"
                                  placeholder="Share the story behind this memory..."
                                  value={description}
                                  onChange={(e) => setDescription(e.target.value)}
                                />
                              </div>

                              {/* Date Fields */}
                              <div className="space-y-4 pt-4 border-t border-gray-100">
                                {/* Current Timestamp Display */}
                                <div className="flex items-center gap-2 text-sm text-gray-600 bg-white/60 backdrop-blur-sm p-3 rounded-lg border border-gray-100">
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
                                    <DatePicker
                                      selected={artifactDate}
                                      onChange={(date: Date | null) => setArtifactDate(date)}
                                      showTimeSelect
                                      timeFormat="HH:mm"
                                      timeIntervals={15}
                                      dateFormat="MMMM d, yyyy h:mm aa"
                                      placeholderText="Select date and time"
                                      className="w-full rounded-md border border-gray-200 bg-white/50 backdrop-blur-sm px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500 transition-all duration-300"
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
                                            className="w-full pr-10 border-gray-200 bg-white/50 backdrop-blur-sm text-gray-900 focus:border-indigo-500 focus:ring-indigo-500"
                                            readOnly
                                          />
                                          <Calendar className="absolute right-3 w-4 h-4 text-gray-500" />
                                        </div>
                                      }
                                    />
                                  </div>
                                  <p className="mt-1 text-xs text-gray-500">
                                    Specify when this memory or artifact was originally created
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-col gap-3 pt-4">
                              <Button
                                onClick={() => mintNFTCapsule(
                                  selectedFile!,
                                  title,
                                  description,
                                  artifactDate || new Date()
                                )}
                                disabled={!selectedFile || isUploading}
                                className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed py-6 rounded-xl font-medium text-lg shadow-lg shadow-indigo-200 hover:shadow-xl hover:shadow-indigo-300/20 disabled:hover:shadow-none"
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
                              <Button
                                variant="outline"
                                className="w-full border-gray-200 hover:bg-gray-50 transition-all duration-300"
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
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto p-6">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                    <p className="text-sm text-gray-500">Loading your NFT capsules...</p>
                  </div>
                </div>
              ) : (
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
              )}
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
    </div>
  );
} 