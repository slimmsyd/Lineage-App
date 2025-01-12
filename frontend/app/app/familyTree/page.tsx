"use client"

import { useRouter, usePathname } from 'next/navigation';
import { FamilyTree } from '@/components/FamilyTree';
import { DashboardSidebar } from '@/components/DashboardSidebar';
import { RightDashboard } from '@/components/RightDashboard';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

export default function FamilyTreePage() {
  const { data: session } = useSession();
  
  const router = useRouter();
  const pathname = usePathname();
  const currentMember = pathname.split('/').pop() || 'me';
  const [userDetails, setUserDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);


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

  useEffect(() => {
    fetchUserDetails();
  }, []);

  const handleNodeClick = (nodeId: string) => {
    router.push(`/app/familyTree/${nodeId}`);
  };

  const handleNavigation = (page: string) => {
    router.push(`/app/${page}`);
  };

  const handleInvite = () => {
    // Handle invite functionality
    console.log('Invite clicked');
  };

  const handleSendMessage = (message: string) => {
    // Handle sending message
    console.log('Message sent:', message);
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden">
  
  <DashboardSidebar
        activePage="familyTree"
        onNavigate={handleNavigation}
        userName={userDetails?.user?.name?.split(" ")[0] || "User"}
        userAvatar={userDetails?.user?.profileImage || "/dashboard/avatar.jpeg"}
        rewardPoints={10}
      />
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={80} minSize={30}>
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1 mx-4 my-2">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-zinc-300" />
              <Input
                placeholder="Search your legacy"
                className="pl-8 bg-white border-zinc-100 focus:ring-zinc-200 focus:border-zinc-200 text-zinc-500 placeholder:text-zinc-300"
              />
            </div>
          </div>
              
          <div className="container mx-auto p-4">
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-2xl font-bold text-[#3B35C3]">Family Tree</h1>
           
            </div>
            <div className="border rounded-lg p-4 bg-white shadow-lg" style={{ height: 'calc(100vh - 150px)' }}>
              <FamilyTree 
                currentPage={currentMember}
                onNodeClick={handleNodeClick}
                className="w-full h-full"
                userProfileImage={userDetails?.user?.profileImage}
              />
            </div>
          </div>
        </ResizablePanel>
        
        <ResizableHandle withHandle className="bg-zinc-100 border-l border-r border-zinc-200" />
        
        <ResizablePanel defaultSize={20} minSize={25} maxSize={30}>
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