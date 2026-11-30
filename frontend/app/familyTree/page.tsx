"use client"

import { useRouter, usePathname } from 'next/navigation';
import { FamilyTree } from '@/components/FamilyTree';
import { DashboardSidebar } from '@/components/DashboardSidebar';
import { RightDashboard } from '@/components/RightDashboard';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { buildTreeChart, TreePayloadNode } from '@/lib/tree-chart';
import { GraphEdge } from '@/lib/relationship-graph';
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { FamilyList } from '@/components/FamilyList' ;
import { TraditionalTree } from "@/components/TraditionalTree"
import { AgeGroupView } from "@/components/AgeGroupView";

export default function FamilyTreePage() {
  const { data: session } = useSession();
  
  const router = useRouter();
  const pathname = usePathname();
  const currentMember = pathname.split('/').pop() || 'me';
  const [userDetails, setUserDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [memberCount, setMemberCount] = useState(0);
  const [workspaceId, setWorkspaceId] = useState<string>('');
  const [networkValue, setNetworkValue] = useState<number>(0);
  const [networkValueChange, setNetworkValueChange] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'graph' | 'list' | 'tree' | 'age'>('graph');
  const [treeNodes, setTreeNodes] = useState<TreePayloadNode[]>([]);
  const [treeEdges, setTreeEdges] = useState<GraphEdge[]>([]);

  const fetchUserDetails = async () => {
    setIsLoading(true);
    try {
      const email = session?.user?.email;
      const response = await fetch(
        `/api/users/email/${encodeURIComponent(email as string)}`
      );
      const data = await response.json();

      if (data.success) {
        console.log("User details:", data);
        setUserDetails(data);
      } else {
        console.error("Failed to fetch user:", data.error);
        setUserDetails({
          exists: false,
          user: {
            id: "",
            email,
            name: "User",
            milestones: [],
          },
        });
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      setUserDetails(null);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchWorkspaceInfo = async () => {
    try {
      const response = await fetch('/api/workspaces');
      const data = await response.json();
      const id = data.workspaces?.[0]?.workspaceId?.id as string | undefined;
      if (!data.success || !id) {
        setTreeNodes([]);
        setTreeEdges([]);
        setMemberCount(0);
        return;
      }

      setWorkspaceId(id);
      const treeResponse = await fetch(`/api/workspaces/${id}/tree`);
      const tree = await treeResponse.json();
      if (tree.success) {
        setTreeNodes(tree.nodes ?? []);
        setTreeEdges(tree.edges ?? []);
        setMemberCount(tree.nodes?.length ?? 0);
      }
    } catch (error) {
      console.error('Error fetching workspace info:', error);
    }
  };

  const fetchNetworkValue = async (wsId: string) => {
    try {
      const response = await fetch(`/api/workspaces/${wsId}/network-value`);
      const data = await response.json();
      if (data.success) {
        setNetworkValue(data.totalValue);
        // You could implement change calculation by storing historical values
        setNetworkValueChange(12.5); // This should be calculated based on historical data
      }
    } catch (error) {
      console.error('Error fetching network value:', error);
    }
  };

  useEffect(() => {
    fetchUserDetails();
    if (session?.user?.email) {
      fetchWorkspaceInfo();
    }
  }, [session]);

  const chart = useMemo(
    () => buildTreeChart(treeNodes, treeEdges),
    [treeNodes, treeEdges]
  );
  const focusId = useMemo(() => {
    const userId = userDetails?.user?.id as string | undefined;
    if (!userId) {
      return '';
    }
    return treeNodes.find((node) => node.userId === userId)?.id ?? '';
  }, [treeNodes, userDetails]);

  useEffect(() => {
    if (workspaceId) {
      fetchNetworkValue(workspaceId);
      // Refresh every 5 minutes
      const interval = setInterval(() => fetchNetworkValue(workspaceId), 300000);
      return () => clearInterval(interval);
    }
  }, [workspaceId]);

  const handleNodeClick = (nodeId: string) => {
    router.push(`/profile/${nodeId}`);
  };

  const handleNavigation = (page: string) => {
    router.push(`/${page}`);
  };

  const handleInvite = () => {
    // Handle invite functionality
    console.log('Invite clicked');
  };

  const handleSendMessage = (message: string) => {
    // Handle sending message
    console.log('Message sent:', message);
  };

  const renderViewToggle = () => {
    return (
      <div className="flex items-center gap-2 mb-4">
        <div className="bg-white border border-zinc-200 rounded-lg p-1 flex items-center shadow-sm">
          <button
            onClick={() => setViewMode('graph')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-2 text-sm transition-all ${
              viewMode === 'graph'
                ? 'bg-indigo-50 text-indigo-600'
                : 'text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17 15L12 10L7 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Network
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-2 text-sm transition-all ${
              viewMode === 'list'
                ? 'bg-indigo-50 text-indigo-600'
                : 'text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 6H20M4 12H20M4 18H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            List
          </button>
          <button
            onClick={() => setViewMode('age')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-2 text-sm transition-all ${
              viewMode === 'age'
                ? 'bg-indigo-50 text-indigo-600'
                : 'text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Age Groups
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden">
  
  <DashboardSidebar
        activePage="familyTree"
        onNavigate={handleNavigation}
        userName={userDetails?.user?.name?.split(" ")[0] || "User"}
        userAvatar={userDetails?.user?.profileImage || "/dashboard/avatar.jpeg"}
        rewardPoints={0}
      />
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={80} minSize={30}>
          <div className="flex gap-4 mb-4">
            {/* <div className="relative flex-1 mx-4 my-2">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-zinc-300" />
              <Input
                placeholder="Search your legacy"
                className="pl-8 bg-white border-zinc-100 focus:ring-zinc-200 focus:border-zinc-200 text-zinc-500 placeholder:text-zinc-300"
              />
            </div> */}
          </div>
              
          <div className="container mx-auto p-4">
            {/* <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold text-[#3B35C3]">Family Tree</h1>
            </div> */}

            {/* Network Statistics */}
            {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gradient-to-br from-indigo-50 to-white p-6 rounded-2xl shadow-sm border border-indigo-100/20 hover:shadow-md transition-all duration-300">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-zinc-600 text-sm font-medium">Total Network Value</h3>
                  <span className="bg-indigo-100 text-indigo-600 text-xs px-2 py-1 rounded-full">Live</span>
                </div>
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-indigo-600">
                    ${networkValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-green-500 text-sm">+{networkValueChange}%</span>
                </div>
                <p className="text-zinc-500 text-xs mt-2">Combined wallet holdings across family</p>
              </div>

              <div className="bg-gradient-to-br from-violet-50 to-white p-6 rounded-2xl shadow-sm border border-violet-100/20 hover:shadow-md transition-all duration-300">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-zinc-600 text-sm font-medium">Family Members</h3>
                  <span className="bg-violet-100 text-violet-600 text-xs px-2 py-1 rounded-full">Growing</span>
                </div>
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-violet-600">{memberCount}</span>
                </div>
                <p className="text-zinc-500 text-xs mt-2">Active members in the network</p>
              </div>

              <div className="bg-gradient-to-br from-fuchsia-50 to-white p-6 rounded-2xl shadow-sm border border-fuchsia-100/20 hover:shadow-md transition-all duration-300">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-zinc-600 text-sm font-medium">Total Transactions</h3>
                  <span className="bg-fuchsia-100 text-fuchsia-600 text-xs px-2 py-1 rounded-full">24h</span>
                </div>
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-fuchsia-600">1,234</span>
                  <span className="text-green-500 text-sm">+5.2%</span>
                </div>
                <p className="text-zinc-500 text-xs mt-2">Cross-family blockchain interactions</p>
              </div>
            </div> */}

            <div className="border rounded-lg p-4 bg-white shadow-lg" style={{ height: '95vh' }}>
              {renderViewToggle()}
              {viewMode === 'graph' && (
                <FamilyTree 
                  currentPage={currentMember}
                  onNodeClick={handleNodeClick}
                  className="w-full h-full"
                  userProfileImage={userDetails?.user?.profileImage}
                  preparedGraph={chart}
                  focusId={focusId}
                />
              )}
              {viewMode === 'list' && (
                <FamilyList 
                  currentPage={currentMember}
                  onNodeClick={handleNodeClick}
                  className="w-full h-full overflow-auto"
                  userProfileImage={userDetails?.user?.profileImage}
                />
              )}
              {viewMode === 'age' && (
                <AgeGroupView
                  currentPage={currentMember}
                  onNodeClick={handleNodeClick}
                  className="w-full h-full overflow-auto"
                  userProfileImage={userDetails?.user?.profileImage}
                />
              )}
              {viewMode === 'tree' && (
                <TraditionalTree
                  members={[]}
                  relationships={[]}
                  currentMember={currentMember}
                  onMemberClick={handleNodeClick}
                  className="w-full h-full overflow-auto"
                />
              )}
            </div>
          </div>
        </ResizablePanel>
        
        <ResizableHandle withHandle className="bg-zinc-100 border-l border-r border-zinc-200" />
        
        <ResizablePanel 
        
        defaultSize={0} 
        minSize={0} 
        maxSize={0}
        className="md:min-w-[25%] md:max-w-[30%]"        
        
        >
          <RightDashboard
            userName={userDetails?.user?.name?.split(' ')[0] || "User"}
            userAvatar={userDetails?.user?.profileImage || "/dashboard/avatar.jpeg"}
            userRole={userDetails?.user?.familyRole || "Member"}
            familyMemberCount={0}
            onInvite={handleInvite}
            onSendMessage={handleSendMessage}
          />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
} 