'use client';

import { useEffect, useState } from "react";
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
import { Plus } from "lucide-react";
import { CreateWorkspaceDialog } from "./CreateWorkspaceDialog";
import { RightDashboardProps } from '@/types/user';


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
  joinedAt: string;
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

  const fetchCurrentUser = async () => {
    try {
      const response = await fetch(`/api/users/email/${encodeURIComponent(session?.user?.email || '')}`);
      const data = await response.json();
      if (data.success) {
        setCurrentUser(data.user);
      }

      console.log("Current user:", data);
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
      const response = await fetch(`/api/users/workspaces/${session?.user?.email}`);
      const data = await response.json();
      
      if (data.success) {
        setWorkspaces(data.workspaces);
        console.log("Workspaces:", data.workspaces);
        // If we have workspaces, fetch members of the first workspace
        if (data.workspaces.length > 0) {
          fetchWorkspaceMembers(data.workspaces[0].workspaceId._id);
        }
      } else {
        setError(data.error);
      }
    } catch (error) {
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
        // console.log("All members before filtering:", data.workspace.members);
        // console.log("Current user ID:", currentUser?.id);
        
        const filteredMembers = data.workspace.members.filter(
          (member: WorkspaceMember) => member.userId !== currentUser?.id
        );

        console.log("Filtered members:", filteredMembers);


        // console.log("Filtered members:", filteredMembers);
        setWorkspaceMembers(filteredMembers);
      } else {
        console.error('Failed to fetch workspace members:', data.error);
      }
    } catch (error) {
      console.error('Error fetching workspace members:', error);
    }
  };

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  // Refetch workspace members when currentUser changes
  useEffect(() => {
    if (workspaces.length > 0 && currentUser) {
      fetchWorkspaceMembers(workspaces[0].workspaceId._id);
    }
  }, [workspaces, currentUser]);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase();
  };

  const handleWorkspaceCreated = () => {
    console.log("Workspace created", workspaces);
    fetchWorkspaces();
  };

  const handleSetRelation = async (memberId: string, relation: string) => {
    try {
      const response = await fetch(`/api/workspaces/${workspaces[0]?.workspaceId._id}/members/${memberId}/relation`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ relationshipType: relation }),
      });



      const data = await response.json();
      console.log("Response from setting relation:", data);

      if (data.success) {
        // Refresh the workspace members
        if (workspaces.length > 0) {
          fetchWorkspaceMembers(workspaces[0].workspaceId._id);
        }
        setIsSettingRelation(false);
      }
    } catch (error) {
      console.error('Error setting relation:', error);
    }
  };

  if (isLoading) {
    return <div className="h-full border-l border-zinc-200 p-4">Loading...</div>;
  }

  if (!workspaces || workspaces.length === 0) {
    return (
      <div className="h-full border-l border-zinc-200 p-4">
        <div className="flex items-center gap-3 mb-6">
          <Avatar>
            <AvatarImage src={userAvatar || "/dashboard/avatar.jpeg"} />
                <AvatarFallback className="bg-zinc-100 text-zinc-800">SS</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium text-zinc-800">Hello, Syd</div>
            <div className="text-sm text-zinc-600">Welcome to Lineage</div>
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
            <CreateWorkspaceDialog 
              onWorkspaceCreated={handleWorkspaceCreated}
              triggerButton={
                <Button className="w-full bg-[#3B35C3] text-white hover:bg-[#3B35C3]/90">
                  <Plus size={16} className="mr-2" />
                  Create Family Workspace
                </Button>
              }
            />
            <Button 
              variant="outline" 
              className="w-full border-zinc-200 text-white hover:bg-zinc-100 hover:text-zinc-800 transition-colors"
            >
              Join Existing Workspace
            </Button>
          </CardContent>
        </Card>

        <img 
          src="/dashboard/family-illustration.png" 
          alt="Create your family workspace" 
          className="w-full h-auto mt-8 opacity-50"
        />
      </div>
    );
  }

  return (
    <div className="h-full border-l border-zinc-200 p-4">
      <div className="flex items-center gap-3 mb-6">
        <Avatar>
          <AvatarImage src={userAvatar || "/dashboard/avatar.jpeg"} />
          <AvatarFallback className="bg-zinc-100 text-zinc-800">
            {userName ? getInitials(userName) : 'U'}
          </AvatarFallback>
        </Avatar>
        <div>
          <div className="font-medium text-zinc-800">Hello, {userName?.split(' ')[0]}</div>
          <div className="text-sm text-zinc-600">{userRole || 'Family Member'}</div>
        </div>
      </div>

      {/* Current Workspace */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-sm text-zinc-800">Current Workspace</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">{workspaces[0]?.workspaceId.name}</h4>
                <p className="text-sm text-zinc-600">Role: {workspaces[0]?.role}</p>
              </div>
              <CreateWorkspaceDialog 
                onWorkspaceCreated={handleWorkspaceCreated}
                triggerButton={
                  <Button size="sm" variant="outline">
                    <Plus size={16} className="mr-1" />
                    New
                  </Button>
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Family Members */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm text-zinc-800">Family Members</CardTitle>
            <Button size="sm" variant="outline" onClick={onInvite}>
              <Plus size={16} className="mr-1" />
              Invite
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {workspaceMembers.map((member) => (
              <div key={member.userId} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={member.profileImage || "/dashboard/avatar.jpeg"} />
                    <AvatarFallback className="bg-zinc-100 text-zinc-800">
                      {getInitials(member.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{member.name}</div>
                    <div className="text-sm text-zinc-600">{member.role}</div>
                  </div>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setSelectedMember(member)}
                    >
                      Set Relation
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Set Family Relation with {member.name}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <Select onValueChange={(value) => handleSetRelation(member.userId, value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose relation" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="parent">Parent</SelectItem>
                          <SelectItem value="child">Child</SelectItem>
                          <SelectItem value="sibling">Sibling</SelectItem>
                          <SelectItem value="spouse">Spouse</SelectItem>
                          <SelectItem value="grandparent">Grandparent</SelectItem>
                          <SelectItem value="grandchild">Grandchild</SelectItem>
                          <SelectItem value="aunt-uncle">Aunt/Uncle</SelectItem>
                          <SelectItem value="niece-nephew">Niece/Nephew</SelectItem>
                          <SelectItem value="cousin">Cousin</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 