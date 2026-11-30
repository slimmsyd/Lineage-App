// Create a new file for user-related types
export interface Milestone {
  _id: string;
  date: string;
  title: string;
  description: string;
}

export interface UserDetails {
  user: {
    id: string;
    _id: string;
    name: string;
    email: string;
    profileImage?: string;
    profileImageId?: string;
    occupation?: string;
    phoneNumber?: string;
    birthDay?: string;
    location?: string;
    bio?: string;
    familyRole?: string;
    maritalStatus?: string;
    gender?: string;
    interests?: string[];
    milestones?: Milestone[];
    contributions?: string[];
    primaryWallet?: string;
    workspaces?: Array<{
      _id: string;
      workspaceId: string;
      role?: string;
      joinedAt?: string;
    }>;
  };
  exists: boolean;
} 


export interface DashboardSidebarProps {
  activePage?: string;
  onNavigate?: (page: string) => void;
  userName?: string;
  userAvatar?: string;
  rewardPoints?: number;
}

export interface RightDashboardProps {
  userName: string;
  userAvatar: string;
  userRole: string;
  familyMemberCount: number;
  onInvite: () => void;
  onSendMessage: (message: string) => void;
}

import { SimulationNodeDatum } from 'd3';

export interface TreeNode extends SimulationNodeDatum {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  familyRole?: string;
  relationships: Array<{
    relatedUserId: string;
    relationship: string;
    confirmed: boolean;
  }>;
}

export interface TreeLink extends d3.SimulationLinkDatum<TreeNode> {
  type: string;
}

export interface FamilyTreeProps {
  currentPage: string;
  onNodeClick: (nodeId: string) => void;
  className?: string;
  userProfileImage?: string;
  preparedGraph?: {
    nodes: TreeNode[];
    links: TreeLink[];
  } | null;
  focusId?: string;
}

export interface WorkspaceMember {
  userId: string;
  name: string;
  email: string;
  profileImage?: string;
  role: string;
  joinedAt: string;
  familyConnections?: Array<{
    relatedUserId: string;
    relationship: string;
    confirmed: boolean;
  }>;
}