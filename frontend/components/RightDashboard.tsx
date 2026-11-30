'use client';

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, ChevronDown, List, Menu, X, ChevronUp, Shield, Check, Loader2, Clock, Upload, Image as ImageIcon, Scroll, ChevronRight } from "lucide-react";
import { CreateWorkspaceDialog } from "./CreateWorkspaceDialog";
import { RightDashboardProps } from '@/types/user';
import { InviteMemberDialog } from './InviteMemberDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import KinnectedAsset from "@/public/dashboard/KinnectAsset1.png";
import KinnectAsset1 from "@/public/dashboard/KinnectAsset3.png";
import KinnectAsset2 from "@/public/dashboard/KinnectedAsset.png";
import { getContract, checkNetwork } from '@/utils/contract';
import { toast } from "react-hot-toast";
import { useDropzone } from "react-dropzone";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Update any imports from @/models to @/app/api/models
import Media from '@/app/api/models/Media';
import Workspace from '@/app/api/models/Workspace';

interface Workspace {
  workspaceId: {
    _id: string;
    name: string;
  };
  role: string;
}

interface WorkspaceMember {
  userId: string;
  name: string;
  email: string;
  profileImage?: string;
  role: string;
  familyConnections?: Array<{
    relatedUserId: string;
    relationship: string;
    confirmed: boolean;
  }>;
  joinedAt: string;
}

interface RelationshipRequest {
  _id: string;
  fromUserId: string;
  fromUserName: string;
  relationship: string;
  timestamp: Date;
}

interface NFTValidationRequest {
  requestId: string;
  nftTitle: string;
  creatorAddress: string;
  creatorName: string;
  timestamp: Date;
  validationCount: number;
  requiredValidations: number;
}

interface ValidationStatus {
  validationCount: number;
  isMinted: boolean;
  hasUserValidated: boolean;
}

interface PendingRelationshipNFT {
  inviterId: string;
  inviteeId: string;
  workspaceId: string;
  relationship: string;
  status: 'pending_mint' | 'minted' | 'failed';
  createdAt: Date;
}

interface RelationshipPhotoUploadDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (photoUri: string) => Promise<void>;
  relationshipType: string;
  inviteeName: string;
}

interface SectionState {
  workspace: boolean;
  members: boolean;
  requests: boolean;
  chat: boolean;
}

export function RightDashboard({ userName, userAvatar, userRole, familyMemberCount, onInvite, onSendMessage }: RightDashboardProps) {
  const { data: session } = useSession();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [workspaceMembers, setWorkspaceMembers] = useState<WorkspaceMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [selectedMember, setSelectedMember] = useState<WorkspaceMember | null>(null);
  const [isSettingRelation, setIsSettingRelation] = useState(false);
  const [visibleMemberCount, setVisibleMemberCount] = useState(3);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<Array<{id: string; sender: string; text: string; isAI?: boolean}>>([
    {
      id: '1',
      sender: 'Lineage AI',
      text:   `Welcome! Let's start building your family tree together. By connecting with family members, you'll create a living digital legacy that grows with each relationship. Ready to map your family's story?`,
      isAI: true
    }
  ]);
  const [newMessage, setNewMessage] = useState('');
  const [showWorkspaceWarning, setShowWorkspaceWarning] = useState(false);
  const [pendingWorkspaceCreation, setPendingWorkspaceCreation] = useState(false);
  const [selectedWorkspace, setSelectedWorkspace] = useState<Workspace | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [relationshipRequests, setRelationshipRequests] = useState<RelationshipRequest[]>([]);
  const [isAccepting, setIsAccepting] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [mockWorkspace, setMockWorkspace] = useState<any>(null);
  const [randomImage, setRandomImage] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [nftValidationRequests, setNftValidationRequests] = useState<NFTValidationRequest[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [pendingRelationshipNFTs, setPendingRelationshipNFTs] = useState<PendingRelationshipNFT[]>([]);
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);
  const [selectedPending, setSelectedPending] = useState<PendingRelationshipNFT | null>(null);
  const [collapsedSections, setCollapsedSections] = useState<SectionState>({
    workspace: false,
    members: false,
    requests: false,
    chat: false,
  });
  const [editingWorkspaceName, setEditingWorkspaceName] = useState('');
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedRelationship, setSelectedRelationship] = useState<string | null>(null);
  const [pendingInvitations, setPendingInvitations] = useState<any[]>([]);

  const router = useRouter();

  const fetchCurrentUser = async () => {
    try {
      const response = await fetch(`/api/users/email/${encodeURIComponent(session?.user?.email || '')}`);
      const data = await response.json();
      if (data.success) {
        setCurrentUser(data.user);
      }
    } catch (error) {
      console.error('Error fetching current user:', error);
    }
  };

  useEffect(() => {
    if (session?.user?.email) {
      fetchCurrentUser();
    }
  }, [session]);

  const fetchWorkspaces = async () => {
    try {
      // console.log('Fetching workspaces for email:', session?.user?.email);
      const response = await fetch('/api/workspaces');
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Workspace fetch failed:', {
          status: response.status,
          statusText: response.statusText,
          error: errorData
        });
        setError(errorData.error || 'Failed to fetch workspaces');
        return;
      }

      const data = await response.json();
      // console.log('Workspace data received:', data);

      if (data.success) {
        // console.log('Setting workspaces:', data.workspaces.length);
        setWorkspaces(data.workspaces);
        
        // Set the first workspace as selected if we have workspaces and no workspace is currently selected
        if (data.workspaces.length > 0 && !selectedWorkspace) {
          const firstWorkspace = data.workspaces[0];
          // console.log('Setting first workspace:', firstWorkspace);
          setSelectedWorkspace(firstWorkspace);
          fetchWorkspaceMembers(firstWorkspace.workspaceId._id);
        }
      } else {
        // console.error('Workspace fetch returned success: false', data);
        setError(data.error || 'Failed to fetch workspaces');
      }
    } catch (error) {
      console.error('Error in fetchWorkspaces:', error);
      setError('Failed to fetch workspaces');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchWorkspaceMembers = async (workspaceId: string) => {
    try {
      const response = await fetch(`/api/workspaces/${workspaceId}/members`);
      const data = await response.json();
      
      if (data.success) {
        const currentUserMember = data.workspace.members.find(
          (member: any) => {
            const memberId = member?.userId?._id || member?.userId?.id || member?.userId;
            const memberEmail = member?.userId?.email;
            return memberId === currentUser?.id || (memberEmail && memberEmail === session?.user?.email);
          }
        );
        setIsAdmin(currentUserMember?.role === 'admin');

        // Filter out current user and handle null cases
        const otherMembers = data.workspace.members.filter((member: any) => {
          if (!member || !member.userId) return false;
          const memberId = member.userId._id || member.userId.id || member.userId;
          const memberEmail = member.userId.email;
          return memberId !== currentUser?.id && memberEmail !== session?.user?.email;
        });

        const uniqueMembers = new Map<string, WorkspaceMember>();
        
        otherMembers.forEach((member: any) => {
          if (!member || !member.userId) return;
          
          const memberId = member.userId._id || member.userId;
          if (!memberId) return;

          const validFamilyConnections = member.userId.familyConnections?.filter(
            (conn: any) => 
              conn?.relatedUserId && 
              typeof conn.relatedUserId === 'object' &&
              conn.relatedUserId._id &&
              conn.confirmed
          ) || [];

          uniqueMembers.set(memberId, {
            userId: memberId,
            name: member.userId?.name || member.name || 'Unknown Member',
            email: member.userId?.email || member.email || '',
            profileImage: member.userId?.profileImage || member.profileImage,
            role: member.role || 'member',
            familyConnections: validFamilyConnections,
            joinedAt: member.joinedAt || new Date().toISOString(),
          });
        });

        const filteredMembers = Array.from(uniqueMembers.values());
        setWorkspaceMembers(filteredMembers);
      } else {
        console.error('Error in response:', data.error);
        setWorkspaceMembers([]);
      }
    } catch (error) {
      console.error('Error fetching workspace members:', error);
      setWorkspaceMembers([]);
    }
  };

  const handleViewMore = () => {
    setIsExpanded(!isExpanded);
    setVisibleMemberCount(prev => isExpanded ? 3 : workspaceMembers.length);
  };

  useEffect(() => {
    if (session?.user?.email) {
      fetchWorkspaces();
    }
  }, [session?.user?.email]);

  useEffect(() => {
    if (workspaces.length > 0 && currentUser) {
      fetchWorkspaceMembers(workspaces[0].workspaceId._id);
    }
  }, [workspaces, currentUser]);

  const getInitials = (name: string | undefined) => {
    if (!name) return '';
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase();
  };


  
  const handleWorkspaceCreation = async () => {
    if (workspaces.length > 0) {
      setError('Only one workspace is allowed per user at this time');
      return;
    }
    
    // Select random image for the success dialog
    const randomIndex = Math.floor(Math.random() * images.length);
    setRandomImage(images[randomIndex]);
    
    setPendingWorkspaceCreation(true);
  };

  const handleWorkspaceCreated = (workspace: any) => {
    // console.log("Workspace created:", workspace);
    setPendingWorkspaceCreation(false);
    
    setMockWorkspace({
      _id: workspace._id,
      name: workspace.name,
      createdAt: workspace.createdAt,
      members: workspace.members,
      entityId: workspace.entityId,
      metadataTxId: workspace.metadataTxId
    });
    
    setShowSuccessDialog(true);
    fetchWorkspaces();
  };

  const handleSetRelation = async (memberId: string, relation: string) => {
    try {
      if (!isAdmin) {
        setError('Only administrators can set family relationships');
        return;
      }

      const member = workspaceMembers.find(m => m.userId === memberId);
      const existingRelation = member?.familyConnections?.find(
        conn => conn.relatedUserId === currentUser?.id
      );

      if (existingRelation && existingRelation.confirmed) {
        setError('A confirmed relationship already exists with this member');
        return;
      }

      const response = await fetch(`/api/users/${currentUser?.id}/relationships`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          relatedUserId: memberId,
          relationship: relation
        }),
      });

      const data = await response.json();

      if (data.success) {
        if (workspaces.length > 0) {
          fetchWorkspaceMembers(workspaces[0].workspaceId._id);
        }
        setIsSettingRelation(false);
      } else {
        setError(data.error || 'Failed to set relationship');
      }
    } catch (error) {
      console.error('Error setting relation:', error);
      setError('Failed to set relationship');
    }
  };

  const handleRequestRelationship = async (toUserId: string, relationship: string) => {
    try {
      console.log('🔵 Connect button clicked - Starting relationship request...');
      console.log('📝 Request details:', { toUserId, relationship });

      if (!currentUser?.id) {
        console.log('❌ Error: User not authenticated');
        toast.error('User not authenticated');
        return;
      }

      toast.loading('Sending invitation...', { id: 'relationshipRequest' });
      console.log('🔄 Sending API request...');

      const response = await fetch(`/api/users/${currentUser.id}/relationships/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          toUserId,
          relationship,
        }),
      });

      const data = await response.json();
      console.log('📬 API Response:', data);
      
      if (data.success) {
        console.log('✅ Relationship request sent successfully');
        setError(null);
        setSelectedMember(null);
        setSelectedRelationship(null);
        setIsEditDialogOpen(false);
        toast.success('Invitation sent successfully!', { id: 'relationshipRequest' });
      } else {
        console.log('❌ Failed to send relationship request:', data.error);
        setError(data.error || 'Failed to send relationship request');
        toast.error(data.error || 'Failed to send relationship request', { id: 'relationshipRequest' });
      }
    } catch (err) {
      console.log('❌ Error in handleRequestRelationship:', err);
      setError('Failed to send relationship request');
      toast.error('Failed to send relationship request', { id: 'relationshipRequest' });
      console.error(err);
    }
  };

  const handleAcceptRelationship = async (requestId: string, accept: boolean) => {
    try {
      setIsAccepting(requestId);
      const response = await fetch(`/api/users/${currentUser.id}/relationships/respond`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requestId: requestId,
          accept,
        }),
      });

      const data = await response.json();
      if (data.success) {
        fetchPendingRequests();
        if (selectedWorkspace?.workspaceId._id) {
          fetchWorkspaceMembers(selectedWorkspace.workspaceId._id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAccepting(null);
    }
  };

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      sender: userName || 'You',
      text: newMessage
    };
    setMessages(prev => [...prev, userMessage]);

    setTimeout(() => {
      const aiMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'Lineage AI',
        text: "Thank you for your message! Focus on Builing out the Tree this is a future feature!",
        isAI: true
      };
      setMessages(prev => [...prev, aiMessage]);
    }, 1000);

    setNewMessage('');
  };

  const handleWorkspaceSwitch = (workspace: Workspace) => {
    setSelectedWorkspace(workspace);
    fetchWorkspaceMembers(workspace.workspaceId._id);
  };

  const fetchPendingRequests = async () => {
    try {
      if (!currentUser?.id) return;
      
      const [relationshipResponse, invitationsResponse] = await Promise.all([
        fetch(`/api/users/${currentUser.id}/relationships/pending`),
        fetch(`/api/invitations/pending/${currentUser.id}`)
      ]);

      const [relationshipData, invitationsData] = await Promise.all([
        relationshipResponse.json(),
        invitationsResponse.json()
      ]);

      if (relationshipData.success) {
        setRelationshipRequests(relationshipData.requests);
      }

      if (invitationsData.success) {
        setPendingInvitations(invitationsData.invitations);
      }
    } catch (error) {
      console.error('Error fetching pending requests:', error);
    }
  };

  useEffect(() => {
    if (currentUser?.id) {
      fetchPendingRequests();
      const interval = setInterval(fetchPendingRequests, 30000);
      return () => clearInterval(interval);
    }
  }, [currentUser]);

  useEffect(() => {
    // Load images
    Promise.all([
      import("@/public/dashboard/KinnectAsset1.png"),
      import("@/public/dashboard/KinnectAsset3.png"),
      import("@/public/dashboard/KinnectedAsset.png"),
    ]).then((imports) => {
      const imagePaths = imports.map((imported) => imported.default.src);
      // console.log("Loaded image paths:", imagePaths);
      setImages(imagePaths);
    });
  }, []);

  const fetchNFTValidationRequests = async () => {
    // console.log('🚀 Starting fetchNFTValidationRequests...');
    try {
      if (typeof window.ethereum === 'undefined') {
        console.error('❌ No ethereum object found in window');
        return;
      }
      
      // First ensure we're connected to the right network
      // console.log('🔍 Checking network...');
      const networkOk = await checkNetwork();
      if (!networkOk) {
        console.error('❌ Network check failed');
        return;
      }
      // console.log('✅ Network check passed');
      
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      if (!accounts || accounts.length === 0) {
        console.error('❌ No connected accounts found');
        return;
      }
      
      const walletAddress = accounts[0];
      // console.log('👛 Connected wallet address:', walletAddress);

      // console.log('📝 Getting MultiSigLineage contract...');
      const contract = await getContract('MultiSigLineage');
      // console.log('✅ Contract instance:', contract);

      // Check if the user is a validator
      // console.log('🔍 Checking if user is a validator...');
      
      const VALIDATOR_ROLE = await contract.VALIDATOR_ROLE();
      const isUserValidator = await contract.hasRole(VALIDATOR_ROLE, walletAddress);
      // console.log('🔑 User validator status:', isUserValidator);

      if (!isUserValidator) {
        // console.log('❌ User is not a validator. User address:', walletAddress);
        return;
      } else {
        // console.log('✅ User is a validator');
      }

      // Get pending validations for this validator
      // console.log('🔍 Getting pending validations...');
      const pendingRequestIds = await contract.getPendingValidationsForValidator(walletAddress);
      // console.log('📋 Pending request IDs:', pendingRequestIds);

      const newRequests: NFTValidationRequest[] = [];

      // Process each request
      // console.log('🔄 Processing requests...');
      for (const requestId of pendingRequestIds) {
        try {
          // console.log(`📄 Getting details for request ${requestId}...`);
          const details = await contract.getRequestDetails(requestId);
          // console.log('📋 Request details:', details);
          
          // console.log('🔍 Getting validation status...');
          const status = await contract.getRequestValidationStatus(requestId);
          // console.log('📊 Validation status:', status);
          
          if (!status.isMinted && !status.hasUserValidated) {
            newRequests.push({
              requestId: requestId.toString(),
              nftTitle: details.title,
              creatorAddress: details.creator,
              creatorName: details.creator_name,
              timestamp: new Date(Number(details.timestamp) * 1000),
              validationCount: Number(status.validationCount),
              requiredValidations: 3
            });
          }
        } catch (error) {
          console.error(`❌ Error processing request ${requestId}:`, error);
        }
      }

      // console.log('✅ Processed requests:', newRequests);
      setNftValidationRequests(newRequests);
    } catch (error) {
      console.error('❌ Error in fetchNFTValidationRequests:', error);
    }
  };

  const handleValidationComplete = useCallback(() => {
    fetchNFTValidationRequests();
  }, []);

  // Add this after other useEffect hooks
  useEffect(() => {
    // console.log('🔄 Setting up NFT validation requests fetch...');
    const fetchValidations = async () => {
      if (typeof window.ethereum !== 'undefined') {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts && accounts.length > 0) {
          // console.log('👛 Wallet connected, fetching validations...');
          fetchNFTValidationRequests();
        }
      }
    };

    fetchValidations();

    // Also listen for wallet connection changes
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        // console.log('👛 Accounts changed, fetching validations...');
        if (accounts.length > 0) {
          fetchNFTValidationRequests();
        }
      });
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', fetchNFTValidationRequests);
      }
    };
  }, []); // Empty dependency array means this runs once when component mounts

  const fetchPendingRelationshipNFTs = async () => {
    if (!currentUser?.id) return;
    
    try {
      const response = await fetch(`/api/users/${currentUser.id}/pending-relationship-nfts`);
      const data = await response.json();
      
      if (data.success) {
        // console.log("Pending NFTs found:", data.pendingNFTs);
        setPendingRelationshipNFTs(data.pendingNFTs);
      }
    } catch (error) {
      console.error('Error fetching pending NFTs:', error);
    }
  };


  useEffect(() => {

    // console.log("pending relationship nfts heeee", pendingRelationshipNFTs)
   
  }, [pendingRelationshipNFTs])
  

  useEffect(() => {
    if (currentUser?.id) {
      fetchPendingRelationshipNFTs();
    }
  }, [currentUser]);

  const handleMintRelationshipNFT = async (pending: PendingRelationshipNFT) => {
    setSelectedPending(pending);
    setShowPhotoUpload(true);
  };

  const handlePhotoUpload = async (photoUri: string) => {
    if (!selectedPending) return;

    try {
      const contract = await getContract('RelationshipRecord');
      
      // Create metadata for the relationship
      const metadata = JSON.stringify({
        inviterId: selectedPending.inviterId,
        inviteeId: selectedPending.inviteeId,
        workspaceId: selectedPending.workspaceId,
        relationship: selectedPending.relationship,
        timestamp: new Date().toISOString(),
        relationshipPhoto: photoUri // Add the photo URI to metadata
      });

      // Get both users' wallet addresses
      const [inviterResponse, inviteeResponse] = await Promise.all([
        fetch(`/api/users/${selectedPending.inviterId}`),
        fetch(`/api/users/${selectedPending.inviteeId}`)
      ]);
      
      const [inviterData, inviteeData] = await Promise.all([
        inviterResponse.json(),
        inviteeResponse.json()
      ]);

      // Propose the relationship on blockchain
      const tx = await contract.proposeRelationship(
        inviteeData.user.primaryWallet,
        selectedPending.relationship,
        metadata
      );
      await tx.wait();

      // Update the pending NFT status in MongoDB
      await fetch(`/api/users/pending-relationship-nfts/${selectedPending.inviterId}/${selectedPending.inviteeId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'minted',
          transactionHash: tx.hash,
          relationshipPhoto: photoUri
        })
      });

      // Refresh the pending NFTs list
      fetchPendingRelationshipNFTs();

      toast.success('Relationship NFT created successfully!');
    } catch (error) {
      console.error('Error minting relationship NFT:', error);
      toast.error('Failed to create relationship NFT');
    }
  };

  const toggleSection = (section: keyof SectionState) => {
    setCollapsedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleSaveWorkspaceName = async () => {
    if (selectedWorkspace && editingWorkspaceName.trim()) {
      console.log("this is laoding and clicking ")

      try {
        const response = await fetch(`/api/workspaces/${selectedWorkspace.workspaceId._id}/update`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: editingWorkspaceName,
          }),
        });

        const data = await response.json();
        
        if (data.success) {
          await fetchWorkspaces();
          toast.success('Workspace name updated successfully!');
          setIsEditDialogOpen(false);
        } else {
          toast.error(data.error || 'Failed to update workspace name');
        }
      } catch (error) {
        console.error('Error updating workspace name:', error);
        toast.error('Failed to update workspace name');
      }
    }
  };

  // Update this useEffect to set the initial editing name when dialog opens
  useEffect(() => {
    if (isEditDialogOpen && selectedWorkspace) {
      setEditingWorkspaceName(selectedWorkspace.workspaceId.name);
    }
  }, [isEditDialogOpen, selectedWorkspace]);

  const handleDeclineInvitation = async (invitationId: string) => {
    try {
      const response = await fetch(`/api/invitations/decline/${invitationId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        fetchPendingRequests();
        toast.success('Invitation declined successfully!');
      } else {
        toast.error('Failed to decline invitation');
      }
    } catch (error) {
      console.error('Error declining invitation:', error);
      toast.error('Failed to decline invitation');
    }
  };

  const handleAcceptInvitation = async (invitation: any) => {
    try {
      const response = await fetch(`/api/invitations/accept-direct/${invitation._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        fetchPendingRequests();
        fetchWorkspaces(); // Refresh workspaces to show the new one
        toast.success('Successfully joined workspace!');
      } else {
        toast.error('Failed to join workspace');
      }
    } catch (error) {
      console.error('Error accepting invitation:', error);
      toast.error('Failed to join workspace');
    }
  };


  if (isLoading) {
    return <div className="h-full border-l border-zinc-200 p-4">Loading...</div>;
  }

  if ((!workspaces || workspaces.length === 0) || pendingRelationshipNFTs.length >= 1) {
    // Check for pending invitations or relationship requests
    const hasPendingRequests = pendingInvitations.length > 0 || 
                              relationshipRequests.length > 0 || 
                              pendingRelationshipNFTs.length > 0;

    if (!hasPendingRequests) {
      return (
        <div className="h-full border-l border-zinc-200 p-4">
          <div className="flex items-center gap-3 mb-6">
            <Avatar>
              <AvatarImage src={userAvatar || "/dashboard/avatar.jpeg"} />
              <AvatarFallback className="bg-zinc-100 text-zinc-800">SS</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium !text-black">Hello, {currentUser?.name?.split(' ')[0]}</div>
              <div className="text-sm !text-black">Welcome to Lineage</div>
            </div>
          </div>

          <Card className="bg-zinc-50 border-zinc-200 mb-6">
            <CardHeader>
              <CardTitle className="text-sm text-zinc-800">Create Your Family Workspace</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-zinc-600">
                Start by creating a workspace for your family. This will be your shared space for memories, milestones, and connections.
              </p>
              <Button 
                onClick={handleWorkspaceCreation}
                disabled={workspaces.length > 0}
                className={cn(
                  "h-8 px-3 text-xs",
                  workspaces.length > 0 
                    ? "bg-gray-300 cursor-not-allowed" 
                    : "bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90"
                )}
              >
                {workspaces.length > 0 
                  ? "One Workspace Limit" 
                  : "Create Workspace"}
              </Button>
              <Button 
                variant="outline" 
                className="w-full border-zinc-200  !text-[12px] text-white hover:bg-zinc-100 hover:text-zinc-800 transition-colors"
              >
                Join Existing Workspace
              </Button>
            </CardContent>
          </Card>

          <AlertDialog open={showWorkspaceWarning} onOpenChange={setShowWorkspaceWarning}>
            <AlertDialogContent className="bg-white">
              <AlertDialogHeader>
                <AlertDialogTitle
                className="text-sm text-black"
                >Create Another Workspace?</AlertDialogTitle>
                <AlertDialogDescription
                className="text-sm text-black"
                >
                  You already have an existing workspace. Creating multiple workspaces might make it harder to manage your family connections. Are you sure you want to create another one?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel 
                  onClick={() => setShowWorkspaceWarning(false)}
                  className="border-[#DDDDDD] text-gray-500"
                >
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    setShowWorkspaceWarning(false);
                    setPendingWorkspaceCreation(true);
                  }}
                  className="bg-[#3B35C3] text-white hover:bg-[#3B35C3]/90"
                >
                  Continue
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {pendingWorkspaceCreation && (
            <CreateWorkspaceDialog 
              onWorkspaceCreated={handleWorkspaceCreated}
              onClose={() => setPendingWorkspaceCreation(false)}
              open={pendingWorkspaceCreation}
            />
          )}

          <img 
            src="/dashboard/family-illustration.png" 
            alt="Create your family workspace" 
            className="w-full h-auto mt-8 opacity-50"
          />
        </div>
      );
    }
  }

  return (
    <>
      {/* Mobile Menu Trigger */}
      <button
        className="md:hidden fixed right-4 top-4 z-50 p-2 rounded-full bg-white shadow-lg border border-gray-200"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        {isMobileMenuOpen ? (
          <X className="h-6 w-6 text-gray-600" />
        ) : (
          <Menu className="h-6 w-6 text-gray-600" />
        )}
      </button>

      {/* Desktop View */}
      <div className="hidden md:flex h-full border-l border-zinc-200 p-4 flex-col">
        <div className="flex items-center gap-3 mb-6">
          <Avatar className="h-12 w-12 border border-black border-[0.5px]">
            <AvatarImage src={userAvatar || "/dashboard/avatar.jpeg"} />
            <AvatarFallback className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
              {userName ? getInitials(userName) : 'U'}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium !text-black">Hello, {userName?.split(' ')[0]}</div>
            <div className="text-sm !text-black">
              {userRole === 'pending' ? (
                <span className="text-amber-600">Please select your family role</span>
              ) : (
                userRole || 'Family Member'
              )}
            </div>
          </div>
        </div>

        {/* Workspace Selector */}
        <Card className="mb-4 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-400/10 backdrop-blur-sm">
          <CardHeader className="py-2 px-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-zinc-300 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                Current Workspace
              </CardTitle>
              <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    className="h-7 px-2 text-xs text-zinc-300 hover:bg-indigo-500/20 hover:text-white flex items-center gap-1"
                    onClick={() => {
                      console.log("Opening dialog");
                      setIsEditDialogOpen(true);
                      if (selectedWorkspace) {
                        setEditingWorkspaceName(selectedWorkspace.workspaceId.name);
                      }
                    }}
                  >
                    <ChevronDown size={14} />
                    Manage Workspace
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-gradient-to-r from-indigo-950 to-purple-950 border border-purple-400/10">
                  <DialogHeader>
                    <DialogTitle className="text-white">Manage Workspace</DialogTitle>
                    <DialogDescription className="text-zinc-400">
                      Edit workspace details or switch to a different workspace.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-zinc-300">
                        Workspace Name
                      </label>
                      <div className="flex gap-2">
                        <Input
                          value={editingWorkspaceName}
                          onChange={(e) => {
                            console.log("Input changing:", e.target.value);
                            setEditingWorkspaceName(e.target.value);
                          }}
                          className="bg-black/20 border-purple-400/20 text-white flex-1"
                          placeholder="Enter workspace name"
                        />
                        <Button
                          size="sm"
                          className="bg-purple-500 text-white hover:bg-purple-600"
                          onClick={() => {
                            console.log("Save button clicked");
                            handleSaveWorkspaceName();
                          }}
                        >
                          Save
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-zinc-300">
                        Switch Workspace
                      </label>
                      <Select
                        value={selectedWorkspace?.workspaceId._id}
                        onValueChange={(value) => {
                          const workspace = workspaces.find(w => w.workspaceId._id === value);
                          if (workspace) {
                            handleWorkspaceSwitch(workspace);
                          }
                        }}
                      >
                        <SelectTrigger className="bg-black/20 border-purple-400/20 text-white">
                          <SelectValue placeholder="Select workspace" />
                        </SelectTrigger>
                        <SelectContent className="bg-black/90 border border-purple-400/20">
                          {workspaces.map((workspace) => (
                            <SelectItem 
                              key={workspace.workspaceId._id} 
                              value={workspace.workspaceId._id}
                              className="text-zinc-300"
                            >
                              {workspace.workspaceId.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      variant="ghost"
                      className="text-zinc-400 hover:text-white hover:bg-white/10"
                      onClick={() => {
                        console.log("Closing dialog");
                        setIsEditDialogOpen(false);
                      }}
                    >
                      Cancel
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent className="px-3 pb-3">
            <div className="flex items-center justify-between p-2 rounded-md bg-white/5 backdrop-blur-sm border border-purple-400/10">
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-indigo-400/50" />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-white">{selectedWorkspace?.workspaceId.name || 'No workspace selected'}</p>
                    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-5 w-5 p-0 text-zinc-400 hover:text-white hover:bg-white/10 rounded-full"
                          onClick={() => {
                            console.log("Opening quick edit");
                            setIsEditDialogOpen(true);
                            if (selectedWorkspace) {
                              setEditingWorkspaceName(selectedWorkspace.workspaceId.name);
                            }
                          }}
                        >
                          <ChevronDown size={12} />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-gradient-to-r from-indigo-950 to-purple-950 border border-purple-400/10">
                        <DialogHeader>
                          <DialogTitle className="text-white">Quick Edit Workspace</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="flex gap-2">
                            <Input
                              value={editingWorkspaceName}
                              onChange={(e) => setEditingWorkspaceName(e.target.value)}
                              className="bg-black/20 border-purple-400/20 text-white flex-1"
                              placeholder="Enter workspace name"
                            />
                            <Button
                              size="sm"
                              className="bg-purple-500 text-white hover:bg-purple-600"
                              onClick={handleSaveWorkspaceName}
                            >
                              Save
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <p className="text-[10px] text-zinc-400">
                    {selectedWorkspace?.role === 'admin' ? 'Workspace Admin' : 'Family Member'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="px-2 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/20">
                  <p className="text-[10px] text-indigo-400">
                    {workspaceMembers.length} {workspaceMembers.length === 1 ? 'Member' : 'Members'}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-4 bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border border-purple-400/10 backdrop-blur-sm">
          <CardHeader className="py-2 px-3">
            <div className="flex items-center justify-between">
              <div 
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => toggleSection('members')}
              >
                <CardTitle className="text-xs font-medium text-zinc-300 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                  Family Members
                  <ChevronRight 
                    className={cn(
                      "h-4 w-4 transition-transform duration-200",
                      collapsedSections.members ? "rotate-90" : "rotate-0"
                    )} 
                  />
                </CardTitle>
              </div>
              <InviteMemberDialog
                workspaceId={selectedWorkspace?.workspaceId._id || ''}
                triggerButton={
                  <Button 
                    size="sm" 
                    variant="ghost"
                    className="h-7 px-2 text-xs text-zinc-300 hover:bg-purple-500/20 hover:text-white"
                  >
                    <Plus size={14} className="mr-1" />
                    Invite
                  </Button>
                }
              />
            </div>
          </CardHeader>
          {!collapsedSections.members && (
            <CardContent className="px-3 pb-3">
              <div className="space-y-2">
                {workspaceMembers.slice(0, visibleMemberCount).map((member) => {
                  const pendingRequest = relationshipRequests.find(
                    (req) => req.fromUserId === member.userId
                  );
                  
                  const existingConnection = member.familyConnections?.find(
                    (conn) => conn.confirmed && conn.relatedUserId === currentUser?.id
                  );

                  return (
                    <div key={member.userId} className="flex items-center justify-between py-1.5 px-2 rounded-md bg-white hover:bg-zinc-50 transition-colors">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-7 w-7 border border-zinc-200">
                          <AvatarImage src={member.profileImage || "/dashboard/avatar.jpeg"} />
                          <AvatarFallback className="text-xs bg-zinc-100 text-zinc-800">
                            {getInitials(member.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-sm text-zinc-800">{member.name}</div>
                          <div className="text-[10px] text-zinc-500 flex items-center gap-1">
                            <span className="w-1 h-1 rounded-full bg-zinc-300" />
                            {existingConnection ? existingConnection.relationship : 
                             pendingRequest ? 'Connection Pending' : 'Not Connected'}
                          </div>
                        </div>
                      </div>
                      {pendingRequest ? (
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => handleAcceptRelationship(pendingRequest.fromUserId, true)}
                          className="h-7 px-2 text-xs text-emerald-600 hover:bg-emerald-50 border border-emerald-200"
                        >
                          Accept as {pendingRequest.relationship}
                        </Button>
                      ) : (
                        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                          <DialogTrigger asChild>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => setSelectedMember(member)}
                              className="h-7 px-2 text-xs text-indigo-600 hover:bg-indigo-50 border border-indigo-200"
                              disabled={!!pendingRequest}
                            >
                              {existingConnection ? 'Update' : 'Connect'}
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-xs p-4 bg-white border border-zinc-200">
                            <DialogHeader className="space-y-1">
                              <DialogTitle className="text-sm text-zinc-800">
                                {existingConnection ? `Update relationship with ${member.name}` : `Connect with ${member.name}`}
                              </DialogTitle>
                              <DialogDescription className="text-xs text-zinc-500">
                                Select your relationship | Who are you to them?
                              </DialogDescription>
                            </DialogHeader>
                            {error && (
                              <div className="text-xs text-red-600 bg-red-50 p-2 rounded-md mt-2">
                                {error}
                              </div>
                            )}
                            <div className="py-3">
                              <Select 
                                onValueChange={(value) => {
                                  setError(null);
                                  setSelectedRelationship(value);
                                }}
                                value={selectedRelationship || undefined}
                              >
                                <SelectTrigger className="text-sm h-9 bg-white border-zinc-200 text-zinc-800 focus:ring-indigo-500">
                                  <SelectValue placeholder="Choose relation" />
                                </SelectTrigger>
                                <SelectContent className="bg-white border border-zinc-200">
                                  <SelectItem value="mother" className="text-zinc-800">Mother</SelectItem>
                                  <SelectItem value="father" className="text-zinc-800">Father</SelectItem>
                                  <SelectItem value="son" className="text-zinc-800">Son</SelectItem>
                                  <SelectItem value="daughter" className="text-zinc-800">Daughter</SelectItem>
                                  <SelectItem value="sibling" className="text-zinc-800">Sibling</SelectItem>
                                  <SelectItem value="spouse" className="text-zinc-800">Spouse</SelectItem>
                                  <SelectItem value="cousin" className="text-zinc-800">Cousin</SelectItem>
                                  <SelectItem value="aunt" className="text-zinc-800">Aunt</SelectItem>
                                  <SelectItem value="uncle" className="text-zinc-800">Uncle</SelectItem>
                                  <SelectItem value="niece" className="text-zinc-800">Niece</SelectItem>
                                  <SelectItem value="nephew" className="text-zinc-800">Nephew</SelectItem>
                                  <SelectItem value="grandfather" className="text-zinc-800">Grandfather</SelectItem>
                                  <SelectItem value="grandmother" className="text-zinc-800">Grandmother</SelectItem>
                                  <SelectItem value="grandson" className="text-zinc-800">Grandson</SelectItem>
                                  <SelectItem value="granddaughter" className="text-zinc-800">Granddaughter</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="mt-4 flex justify-end gap-2">
                              <Button
                                onClick={() => {
                                  setSelectedRelationship(null);
                                  setSelectedMember(null);
                                  setError(null);
                                  setIsEditDialogOpen(false);
                                }}
                                variant="ghost"
                                className="text-xs text-zinc-500 hover:text-zinc-600"
                              >
                                Cancel
                              </Button>
                              {selectedRelationship ? (
                                <Button
                                  onClick={async () => {
                                    try {
                                      await handleRequestRelationship(member.userId, selectedRelationship);
                                      setIsEditDialogOpen(false);
                                    } catch (err) {
                                      console.error('Failed to send request:', err);
                                    }
                                  }}
                                  className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
                                >
                                  Connect
                                </Button>
                              ) : null}
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}
                    </div>
                  );
                })}
                
                {workspaceMembers.length > 3 && (
                  <Button
                    onClick={handleViewMore}
                    variant="ghost"
                    className="w-full h-8 text-xs text-zinc-500 hover:text-zinc-800 hover:bg-purple-500/10"
                  >
                    {isExpanded ? (
                      <>Show Less <ChevronUp size={14} className="ml-1" /></>
                    ) : (
                      <>View More ({workspaceMembers.length - 3} remaining) <ChevronDown size={14} className="ml-1" /></>
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          )}
        </Card>

        <Card className="mb-4 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-400/10">
          <CardHeader className="py-2 px-3">
            <div className="flex items-center justify-between">
              <div 
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => toggleSection('requests')}
              >
                <CardTitle className="text-xs font-medium text-zinc-300 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
                  Pending Requests ({relationshipRequests.length + nftValidationRequests.length + pendingInvitations.length})
                  <ChevronRight 
                    className={cn(
                      "h-4 w-4 transition-transform duration-200",
                      collapsedSections.requests ? "rotate-90" : "rotate-0"
                    )} 
                  />
                </CardTitle>
              </div>
            </div>
          </CardHeader>
          {!collapsedSections.requests && (
            <CardContent className="px-3 pb-3">
              <div className="flex flex-col gap-2">
                {pendingInvitations.map((invitation) => (
                  <div 
                    key={invitation._id} 
                    className="flex flex-col gap-2 p-2 rounded-md bg-white/5 backdrop-blur-sm border border-purple-400/10"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-1 rounded-full bg-orange-400/50" />
                      <div>
                        <p className="text-sm text-white">{invitation.inviterName}</p>
                        <p className="text-[10px] text-zinc-400">
                          invited you to join {invitation.workspaceName}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleAcceptInvitation(invitation)}
                        className="h-6 px-2 text-[10px] bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20"
                      >
                        Accept Invitation
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeclineInvitation(invitation._id)}
                        className="h-6 px-2 text-[10px] bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20"
                      >
                        Decline
                      </Button>
                    </div>
                  </div>
                ))}

                {relationshipRequests.map((request) => (
                  <div 
                    key={request._id} 
                    className="flex flex-col gap-2 p-2 rounded-md bg-white/5 backdrop-blur-sm border border-purple-400/10"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-1 rounded-full bg-orange-400/50" />
                      <div>
                        <p className="text-sm text-white">{request.fromUserName}</p>
                        <p className="text-[10px] text-zinc-400">
                          wants to connect as your {request.relationship}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleAcceptRelationship(request._id, true)}
                        className="h-6 px-2 text-[10px] bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20"
                        disabled={isAccepting === request._id}
                      >
                        {isAccepting === request._id ? (
                          <span className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
                            Accepting...
                          </span>
                        ) : 'Accept'}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleAcceptRelationship(request._id, false)}
                        className="h-6 px-2 text-[10px] bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20"
                      >
                        Decline
                      </Button>
                    </div>
                  </div>
                ))}

                {nftValidationRequests.map((request) => (
                  <NFTValidationRequestCard 
                    key={request.requestId} 
                    request={request}
                    onValidationComplete={handleValidationComplete}
                  />
                ))}

                {pendingRelationshipNFTs.map((pending) => (
                  <div key={`${pending.inviterId}-${pending.inviteeId}`} 
                       className="flex flex-col gap-2 p-2 rounded-md bg-white/5 backdrop-blur-sm border border-purple-400/10">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-1 rounded-full bg-orange-400/50" />
                      <div>
                        <p className="text-sm text-white">Relationship NFT Pending</p>
                        <p className="text-[10px] text-zinc-400">
                          Create relationship token for {pending.relationship} connection
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleMintRelationshipNFT(pending)}
                      className="h-6 px-2 text-[10px] bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400"
                    >
                      Mint Relationship NFT
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          )}
        </Card>

        <Card className="flex-1 min-h-0 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-400/10 backdrop-blur-sm flex flex-col">
          <CardHeader className="py-2 px-3">
            <div className="flex items-center justify-between">
              <div 
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => toggleSection('chat')}
              >
                <CardTitle className="text-xs font-medium text-zinc-300 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Family Chat
                  <ChevronRight 
                    className={cn(
                      "h-4 w-4 transition-transform duration-200",
                      collapsedSections.chat ? "rotate-90" : "rotate-0"
                    )} 
                  />
                </CardTitle>
              </div>
            </div>
          </CardHeader>
          {!collapsedSections.chat && (
            <CardContent className="p-3 flex-1 min-h-0 flex flex-col">
              <div className="flex-1 min-h-0 rounded-md bg-black/20 border border-purple-400/10 backdrop-blur-sm p-2 overflow-y-auto">
                <div className="space-y-2">
                  {messages.map((message) => (
                    <div key={message.id} className={`flex items-start gap-2 ${message.isAI ? 'opacity-40' : ''}`}>
                      <Avatar className="h-6 w-6 border border-purple-400/20">
                        <AvatarFallback className="text-[10px] bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                          {message.isAI ? 'AI' : getInitials(message.sender)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="text-[10px] text-zinc-400 mb-0.5">{message.sender}</p>
                        <div className="inline-block rounded-lg bg-white/5 px-2 py-1 text-xs text-zinc-300">
                          {message.text}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="flex gap-2 flex-shrink-0 mt-3">
                <Input 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="flex-1 h-8 bg-black/20 border-purple-400/20 text-zinc-300 text-sm placeholder:text-zinc-600"
                  placeholder="Type your message..."
                />
                <Button 
                  size="sm" 
                  onClick={handleSendMessage}
                  className="h-8 px-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90 shadow-none focus:shadow-none active:shadow-none"
                >
                  Send
                </Button>
              </div>
            </CardContent>
          )}
        </Card>
      </div>

      {/* Mobile Slide-in Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 bg-black/50 z-40"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            
            {/* Slide-in Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 20 }}
              className="md:hidden fixed right-0 top-0 bottom-0 w-[85%] max-w-[400px] bg-white z-50 overflow-y-auto"
            >
              <div className="p-4 flex flex-col h-full">
                {/* Mobile Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={userAvatar || "/dashboard/avatar.jpeg"} />
                      <AvatarFallback className="bg-zinc-100 text-zinc-800">
                        {userName ? userName.split(" ").map((n) => n[0]).join("") : "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium text-zinc-800">Hello, {userName?.split(" ")[0]}</div>
                      <div className="text-sm text-zinc-600">
                        {userRole === 'pending' ? (
                          <span className="text-amber-600">Please select your family role</span>
                        ) : (
                          userRole || 'Family Member'
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Only show Workspaces section if there are workspaces */}
                {workspaces.length > 0 && (
                  <Card className="mb-4 bg-white border border-zinc-200">
                    <CardHeader className="py-2 px-3">
                      <CardTitle className="text-xs font-medium text-zinc-800 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                          Workspaces ({workspaces.length})
                        </div>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="h-7 px-2 text-xs text-zinc-600 hover:bg-zinc-100"
                          onClick={handleWorkspaceCreation}
                        >
                          <Plus size={14} className="mr-1" />
                          New
                        </Button>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-3 pb-3">
                      <div className="space-y-2">
                        {workspaces.map((workspace) => (
                          <div
                            key={workspace.workspaceId?._id}
                            className={cn(
                              "flex items-center justify-between p-2 rounded-md transition-colors",
                              selectedWorkspace && workspace.workspaceId._id === selectedWorkspace.workspaceId._id
                                ? "bg-indigo-50 text-indigo-600"
                                : "text-zinc-600 hover:bg-zinc-50"
                            )}
                            onClick={() => handleWorkspaceSwitch(workspace)}
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                              <span className="text-sm">{workspace.workspaceId?.name}</span>
                            </div>
                            {selectedWorkspace && workspace.workspaceId._id === selectedWorkspace.workspaceId._id && (
                              <span className="text-[10px] px-1.5 py-0.5 bg-indigo-100 text-indigo-600 rounded-full">
                                Active
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Only show Members section if there are workspaces */}
                {workspaces.length > 0 && (
                  <Card className="mb-4 bg-white border border-zinc-200">
                    <CardHeader className="py-2 px-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-xs font-medium text-zinc-800 flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                          Family Members
                        </CardTitle>
                        <InviteMemberDialog
                          workspaceId={selectedWorkspace?.workspaceId._id || ''}
                          triggerButton={
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="h-7 px-2 text-xs text-zinc-300 hover:bg-purple-500/20 hover:text-white"
                            >
                              <Plus size={14} className="mr-1" />
                              Invite
                            </Button>
                          }
                        />
                      </div>
                    </CardHeader>
                    <CardContent className="px-3 pb-3">
                      <div className="space-y-2">
                        {workspaceMembers.slice(0, visibleMemberCount).map((member) => {
                          const pendingRequest = relationshipRequests.find(
                            (req) => req.fromUserId === member.userId
                          );
                          
                          const existingConnection = member.familyConnections?.find(
                            (conn) => conn.confirmed && conn.relatedUserId === currentUser?.id
                          );

                          return (
                            <div key={member.userId} className="flex items-center justify-between py-1.5 px-2 rounded-md bg-white hover:bg-zinc-50 transition-colors">
                              <div className="flex items-center gap-2">
                                <Avatar className="h-7 w-7 border border-zinc-200">
                                  <AvatarImage src={member.profileImage || "/dashboard/avatar.jpeg"} />
                                  <AvatarFallback className="text-xs bg-zinc-100 text-zinc-800">
                                    {getInitials(member.name)}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <div className="font-medium text-sm text-zinc-800">{member.name}</div>
                                  <div className="text-[10px] text-zinc-500 flex items-center gap-1">
                                    <span className="w-1 h-1 rounded-full bg-zinc-300" />
                                    {existingConnection ? existingConnection.relationship : 
                                     pendingRequest ? 'Connection Pending' : 'Not Connected'}
                                  </div>
                                </div>
                              </div>
                              {pendingRequest ? (
                                <Button 
                                  size="sm" 
                                  variant="ghost"
                                  onClick={() => handleAcceptRelationship(pendingRequest.fromUserId, true)}
                                  className="h-7 px-2 text-xs text-emerald-600 hover:bg-emerald-50 border border-emerald-200"
                                >
                                  Accept as {pendingRequest.relationship}
                                </Button>
                              ) : (
                                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                                  <DialogTrigger asChild>
                                    <Button 
                                      size="sm" 
                                      variant="ghost"
                                      onClick={() => setSelectedMember(member)}
                                      className="h-7 px-2 text-xs text-indigo-600 hover:bg-indigo-50 border border-indigo-200"
                                      disabled={!!pendingRequest}
                                    >
                                      {existingConnection ? 'Update' : 'Connect'}
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-xs p-4 bg-white border border-zinc-200">
                                    <DialogHeader className="space-y-1">
                                      <DialogTitle className="text-sm text-zinc-800">
                                        {existingConnection ? `Update relationship with ${member.name}` : `Connect with ${member.name}`}
                                      </DialogTitle>
                                      <DialogDescription className="text-xs text-zinc-500">
                                        Select your relationship | Who are you to them?
                                      </DialogDescription>
                                    </DialogHeader>
                                    {error && (
                                      <div className="text-xs text-red-600 bg-red-50 p-2 rounded-md mt-2">
                                        {error}
                                      </div>
                                    )}
                                    <div className="py-3">
                                      <Select 
                                        onValueChange={(value) => {
                                          setError(null);
                                          setSelectedRelationship(value);
                                        }}
                                        value={selectedRelationship || undefined}
                                      >
                                        <SelectTrigger className="text-sm h-9 bg-white border-zinc-200 text-zinc-800 focus:ring-indigo-500">
                                          <SelectValue placeholder="Choose relation" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white border border-zinc-200">
                                          <SelectItem value="mother" className="text-zinc-800">Mother</SelectItem>
                                          <SelectItem value="father" className="text-zinc-800">Father</SelectItem>
                                          <SelectItem value="son" className="text-zinc-800">Son</SelectItem>
                                          <SelectItem value="daughter" className="text-zinc-800">Daughter</SelectItem>
                                          <SelectItem value="sibling" className="text-zinc-800">Sibling</SelectItem>
                                          <SelectItem value="spouse" className="text-zinc-800">Spouse</SelectItem>
                                          <SelectItem value="cousin" className="text-zinc-800">Cousin</SelectItem>
                                          <SelectItem value="aunt" className="text-zinc-800">Aunt</SelectItem>
                                          <SelectItem value="uncle" className="text-zinc-800">Uncle</SelectItem>
                                          <SelectItem value="niece" className="text-zinc-800">Niece</SelectItem>
                                          <SelectItem value="nephew" className="text-zinc-800">Nephew</SelectItem>
                                          <SelectItem value="grandfather" className="text-zinc-800">Grandfather</SelectItem>
                                          <SelectItem value="grandmother" className="text-zinc-800">Grandmother</SelectItem>
                                          <SelectItem value="grandson" className="text-zinc-800">Grandson</SelectItem>
                                          <SelectItem value="granddaughter" className="text-zinc-800">Granddaughter</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div className="mt-4 flex justify-end gap-2">
                                      <Button
                                        onClick={() => {
                                          setSelectedRelationship(null);
                                          setSelectedMember(null);
                                          setError(null);
                                          setIsEditDialogOpen(false);
                                        }}
                                        variant="ghost"
                                        className="text-xs text-zinc-500 hover:text-zinc-600"
                                      >
                                        Cancel
                                      </Button>
                                      {selectedRelationship ? (
                                        <Button
                                          onClick={async () => {
                                            try {
                                              await handleRequestRelationship(member.userId, selectedRelationship);
                                              setIsEditDialogOpen(false);
                                            } catch (err) {
                                              console.error('Failed to send request:', err);
                                            }
                                          }}
                                          className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
                                        >
                                          Connect
                                        </Button>
                                      ) : null}
                                    </div>
                                  </DialogContent>
                                </Dialog>
                              )}
                            </div>
                          );
                        })}
                        
                        {workspaceMembers.length > 3 && (
                          <Button
                            onClick={handleViewMore}
                            variant="ghost"
                            className="w-full h-8 text-xs text-zinc-500 hover:text-zinc-800 hover:bg-purple-500/10"
                          >
                            {isExpanded ? (
                              <>Show Less <ChevronUp size={14} className="ml-1" /></>
                            ) : (
                              <>View More ({workspaceMembers.length - 3} remaining) <ChevronDown size={14} className="ml-1" /></>
                            )}
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Always show Pending Requests section if there are any requests */}
                {(relationshipRequests.length > 0 || nftValidationRequests.length > 0 || pendingInvitations.length > 0) && (
                  <Card className="mb-4 bg-white border border-zinc-200">
                    <CardHeader className="py-2 px-3">
                      <CardTitle className="text-xs font-medium text-zinc-800 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                        Pending Requests ({relationshipRequests.length + nftValidationRequests.length + pendingInvitations.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-3 pb-3">
                      <div className="flex flex-col gap-2">
                        {pendingInvitations.map((invitation) => (
                          <div 
                            key={invitation._id} 
                            className="flex flex-col gap-2 p-2 rounded-md bg-white/5 hover:bg-orange-500/5 transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-1 h-1 rounded-full bg-orange-400/50" />
                              <div>
                                <p className="text-sm text-zinc-800">{invitation.inviterName}</p>
                                <p className="text-[10px] text-zinc-500">
                                  invited you to join {invitation.workspaceName}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleAcceptInvitation(invitation)}
                                className="h-6 px-2 text-[10px] bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600"
                              >
                                Accept Invitation
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeclineInvitation(invitation._id)}
                                className="h-6 px-2 text-[10px] bg-red-500/10 hover:bg-red-500/20 text-red-600"
                              >
                                Decline
                              </Button>
                            </div>
                          </div>
                        ))}

                        {relationshipRequests.map((request) => (
                          <div 
                            key={request._id} 
                            className="flex flex-col gap-2 p-2 rounded-md bg-white/5 hover:bg-orange-500/5 transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-1 h-1 rounded-full bg-orange-400/50" />
                              <div>
                                <p className="text-sm text-zinc-800">{request.fromUserName}</p>
                                <p className="text-[10px] text-zinc-500">
                                  wants to connect as your {request.relationship}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleAcceptRelationship(request._id, true)}
                                className="h-6 px-2 text-[10px] bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600"
                                disabled={isAccepting === request._id}
                              >
                                {isAccepting === request._id ? 'Accepting...' : 'Accept'}
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleAcceptRelationship(request._id, false)}
                                className="h-6 px-2 text-[10px] bg-red-500/10 hover:bg-red-500/20 text-red-600"
                              >
                                Decline
                              </Button>
                            </div>
                          </div>
                        ))}

                        {nftValidationRequests.map((request) => (
                          <NFTValidationRequestCard key={request.requestId} request={request} />
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Only show Chat section if there are workspaces */}
                {workspaces.length > 0 && (
                  <Card className="flex-1 bg-white border border-zinc-200 flex flex-col">
                    <CardHeader className="py-2 px-3">
                      <CardTitle className="text-xs font-medium text-zinc-800 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Family Chat
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-3 flex-1 flex flex-col">
                      {/* Chat Messages */}
                      <div className="flex-1 space-y-2 overflow-y-auto mb-4">
                        {messages.map((message) => (
                          <div key={message.id} className={`flex items-start gap-2 ${message.isAI ? 'opacity-70' : ''}`}>
                            <Avatar className="h-6 w-6 border border-zinc-200">
                              <AvatarFallback className="text-[10px] bg-zinc-100 text-zinc-800">
                                {message.isAI ? 'AI' : getInitials(message.sender)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <p className="text-[10px] text-zinc-500 mb-0.5">{message.sender}</p>
                              <div className="inline-block rounded-lg bg-zinc-50 px-2 py-1 text-xs text-zinc-800">
                                {message.text}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Chat Input */}
                      <div className="flex gap-2 mt-auto">
                        <Input 
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                          className="flex-1 h-8 bg-zinc-50 border-zinc-200 text-zinc-800 text-sm placeholder:text-zinc-400"
                          placeholder="Type your message..."
                        />
                        <Button 
                          size="sm" 
                          onClick={handleSendMessage}
                          className="h-8 px-3 bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                          Send
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Show workspace creation prompt if no workspaces */}
                {workspaces.length === 0 && (
                  <Card className="mb-4 bg-white border border-zinc-200">
                    <CardHeader className="py-2 px-3">
                      <CardTitle className="text-sm text-zinc-800">Create Your Family Workspace</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-zinc-600">
                        Start by creating a workspace for your family. This will be your shared space for memories, milestones, and connections.
                      </p>
                      <Button 
                        onClick={handleWorkspaceCreation}
                        className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90"
                      >
                        Create Workspace
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Add the CreateWorkspaceDialog here */}
      {pendingWorkspaceCreation && (
        <CreateWorkspaceDialog 
          onWorkspaceCreated={handleWorkspaceCreated}
          onClose={() => setPendingWorkspaceCreation(false)}
          open={pendingWorkspaceCreation}
        />
      )}

      {showSuccessDialog && (
        <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
          <DialogContent className="sm:max-w-[500px] bg-gradient-to-b from-white to-gray-50 border-0 p-0 overflow-hidden">
            {/* Top Decorative Banner */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 w-full" />
            
            <div className="p-6">
              <DialogHeader className="space-y-6">
                {/* Logo Container */}
                <div className="flex justify-center">
                  <div 
                    className="bg-white rounded-3xl p-6 shadow-2xl border border-gray-100 transform -translate-y-6 hover:scale-105 transition-transform duration-300"
                  >
                    <div className="relative">
                      {/* Decorative background glow */}
                      <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 blur-2xl rounded-full" />
                      
                      <motion.img 
                        key={randomImage}
                        src={randomImage}
                        alt="Kinnected Logo" 
                        className="h-32 w-auto object-contain relative z-10"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  </div>
                </div>

                {/* Title & Description - adjust spacing */}
                <div className="space-y-2 -mt-2">
                  <DialogTitle className="text-center text-2xl font-bold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                    Welcome to Your Family Space! 🎉
                  </DialogTitle>
                  <DialogDescription className="text-center text-gray-600 text-base max-w-sm mx-auto">
                    Your workspace has been created successfully. Let's start building your family's digital legacy together.
                  </DialogDescription>
                </div>
              </DialogHeader>

              <div className="mt-8 space-y-6">
                {/* Workspace Info Card */}
                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 space-y-3">
                  <h4 className="text-sm font-semibold text-gray-900 pb-2 border-b border-gray-100">
                    Workspace Details
                  </h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Workspace Name</span>
                      <span className="text-sm font-medium text-gray-900 bg-gray-50 px-3 py-1 rounded-full">
                        {mockWorkspace?.name}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Your Role</span>
                      <span className="text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                        Workspace Admin
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 pt-2 border-t border-gray-100">
                      <span className="text-xs text-gray-500">Arweave Entity ID (Primary Storage ID)</span>
                      <div className="flex items-center justify-between bg-gray-50 p-2 rounded-lg border border-gray-200">
                        <code className="text-xs font-mono text-gray-600">
                          {mockWorkspace?.entityId}
                        </code>
                        <span className="text-[10px] text-gray-400 bg-white px-2 py-1 rounded-full border border-gray-200">
                          Primary ID
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-gray-500">Metadata Transaction ID</span>
                      <div className="flex items-center justify-between bg-gray-50 p-2 rounded-lg border border-gray-200">
                        <code className="text-xs font-mono text-gray-600">
                          {mockWorkspace?.metadataTxId}
                        </code>
                        <span className="text-[10px] text-gray-400 bg-white px-2 py-1 rounded-full border border-gray-200">
                          Metadata ID
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400 italic mt-1">
                        Save both IDs for data recovery and future reference
                      </span>
                    </div>
                  </div>
                </div>

                {/* Next Steps Card */}
                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-100">
                  <h4 className="text-sm font-semibold text-indigo-900 mb-3">
                    🚀 Next Steps
                  </h4>
                  <ul className="space-y-2">
                    {[
                      'Invite your family members to join your workspace',
                      'Start preserving your family memories',
                      'Explore family tree visualization'
                    ].map((step, index) => (
                      <li key={index} className="flex items-center text-sm text-indigo-700">
                        <div className="h-1.5 w-1.5 rounded-full bg-indigo-400 mr-2" />
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Button */}
              <DialogFooter className="mt-8">
                <Button
                  type="button"
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90 py-6 rounded-xl font-medium text-lg shadow-lg shadow-indigo-200 transition-all hover:shadow-xl"
                  onClick={() => setShowSuccessDialog(false)}
                >
                  Get Started with Your Family Space
                </Button>
              </DialogFooter>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {showPhotoUpload && selectedPending && (
        <RelationshipPhotoUploadDialog
          isOpen={showPhotoUpload}
          onClose={() => {
            setShowPhotoUpload(false);
            setSelectedPending(null);
          }}
          onUpload={handlePhotoUpload}
          relationshipType={selectedPending.relationship}
          inviteeName="Family Member"
        />
      )}
    </>
  );
}

const NFTValidationRequestCard = ({ request, onValidationComplete }: { 
  request: NFTValidationRequest;
  onValidationComplete?: () => void;
}) => {
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [validationStatus, setValidationStatus] = useState<ValidationStatus>({
    validationCount: request.validationCount,
    isMinted: false,
    hasUserValidated: false
  });

  const handleValidation = async (requestId: string) => {
    if (!requestId) return;
    
    try {
      setIsValidating(true);
      const contract = await getContract('MultiSigLineage');
      
      // First check if we can validate
      const status = await contract.getRequestValidationStatus(requestId);
      if (status.isMinted) {
        toast.error('This NFT has already been minted');
        return;
      }
      if (status.hasUserValidated) {
        toast.error('You have already validated this NFT');
        return;
      }

      // Proceed with validation
      const tx = await contract.validateNFTRequest(requestId);
      toast.loading('Validating NFT...');
      
      await tx.wait();
      
      // Get updated status
      const newStatus = await contract.getRequestValidationStatus(requestId);
      setValidationStatus({
        validationCount: Number(newStatus.validationCount),
        isMinted: newStatus.isMinted,
        hasUserValidated: newStatus.hasUserValidated
      });

      toast.success(newStatus.isMinted 
        ? 'NFT validated and minted successfully!' 
        : 'NFT validated successfully!'
      );

      // Notify parent component
      onValidationComplete?.();
    } catch (error: any) {
      console.error('Error validating NFT:', error);
      toast.error(error.message || 'Failed to validate NFT');
    } finally {
      setIsValidating(false);
    }
  };

  // Fetch initial validation status
  useEffect(() => {
    const fetchValidationStatus = async () => {
      try {
        const contract = await getContract('MultiSigLineage');
        const status = await contract.getRequestValidationStatus(request.requestId);
        setValidationStatus({
          validationCount: Number(status.validationCount),
          isMinted: status.isMinted,
          hasUserValidated: status.hasUserValidated
        });
      } catch (error) {
        console.error('Error fetching validation status:', error);
      }
    };

    fetchValidationStatus();
  }, [request.requestId]);

  return (
    <div className="flex flex-col gap-2 p-2 rounded-md bg-white/5 backdrop-blur-sm border border-purple-400/10">
      <div className="flex items-center gap-2">
        <div className="w-1 h-1 rounded-full bg-indigo-400/50" />
        <div className="flex-1">
          <p className="text-sm text-white">{request.nftTitle}</p>
          <p className="text-[10px] text-zinc-400">
            Requested by {request.creatorName}
          </p>
          <div className="mt-1 flex items-center gap-2">
            <div className="flex-1 h-1 bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                style={{ 
                  width: `${(validationStatus.validationCount / request.requiredValidations) * 100}%` 
                }}
              />
            </div>
            <span className="text-[10px] text-zinc-400">
              {validationStatus.validationCount}/{request.requiredValidations} validations
            </span>
          </div>
        </div>
      </div>
      <div className="flex gap-1">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => handleValidation(request.requestId)}
          className="h-6 px-2 text-[10px] bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20"
          disabled={isValidating || validationStatus.hasUserValidated || validationStatus.isMinted}
        >
          {isValidating ? (
            <span className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
              Validating...
            </span>
          ) : validationStatus.hasUserValidated ? (
            'Already Validated'
          ) : validationStatus.isMinted ? (
            'NFT Minted'
          ) : (
            'Validate NFT'
          )}
        </Button>
      </div>
    </div>
  );
};

const RelationshipPhotoUploadDialog = ({ 
  isOpen, 
  onClose, 
  onUpload,
  relationshipType,
  inviteeName
}: RelationshipPhotoUploadDialogProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      // Create preview
      setPreviewUrl(URL.createObjectURL(file));
      
      try {
        setIsUploading(true);
        
        // Create form data
        const formData = new FormData();
        formData.append('file', file);
        
        // Upload to your storage service (Arweave/IPFS)
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData
        });
        
        const data = await response.json();
        if (data.success) {
          await onUpload(data.uri);
          onClose();
        } else {
          toast.error('Failed to upload photo');
        }
      } catch (error) {
        console.error('Error uploading photo:', error);
        toast.error('Failed to upload photo');
      } finally {
        setIsUploading(false);
      }
    }
  }, [onUpload, onClose]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg']
    },
    maxFiles: 1
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-gradient-to-r from-indigo-950 to-purple-950 border border-purple-400/10">
        <DialogHeader>
          <DialogTitle className="text-white">Add Relationship Photo</DialogTitle>
          <DialogDescription className="text-gray-400">
            Upload a photo to commemorate your {relationshipType} relationship with {inviteeName}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div
            {...getRootProps()}
            className={`
              border-2 border-dashed rounded-xl p-6 text-center cursor-pointer
              transition-colors duration-200
              ${isDragActive 
                ? 'border-purple-400 bg-purple-400/10' 
                : 'border-gray-600 hover:border-purple-400/50'
              }
            `}
          >
            <input {...getInputProps()} />
            {previewUrl ? (
              <div className="space-y-4">
                <img 
                  src={previewUrl} 
                  alt="Preview" 
                  className="max-h-48 mx-auto rounded-lg"
                />
                <p className="text-sm text-gray-400">
                  Click or drag to choose a different photo
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="mx-auto w-12 h-12 rounded-full bg-purple-400/10 flex items-center justify-center">
                  <ImageIcon className="h-6 w-6 text-purple-400" />
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-300">
                    Drop your photo here, or click to select
                  </p>
                  <p className="text-xs text-gray-500">
                    Supports JPG, JPEG, PNG
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            className="text-gray-400 hover:text-white hover:bg-white/10"
          >
            Skip
          </Button>
          <Button
            type="submit"
            disabled={!previewUrl || isUploading}
            className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white"
            onClick={onClose}
          >
            {isUploading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Upload & Continue
              </div>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}; 