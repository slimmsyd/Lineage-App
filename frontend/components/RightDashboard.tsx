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
        <AvatarFallback className="bg-zinc-100 text-zinc-800">SS</AvatarFallback>
        </Avatar>
        <div>
          <div className="font-medium text-zinc-800">Hello, Syd</div>
          <div className="text-sm text-zinc-600">Son, 1st Generation</div>
        </div>
      </div>

      {/* Workspaces Section */}
      <div className="mb-6">
        {/* <div className="flex flex-col items-center justify-between mb-2">
          <h3 className="font-medium text-zinc-800">Your Workspaces</h3>
          <CreateWorkspaceDialog 
            onWorkspaceCreated={handleWorkspaceCreated}
            triggerButton={
              <Button variant="outline" size="sm" className="gap-2">
                <Plus size={16} />
                New Workspace
              </Button>
            }
          />
        </div> */}
        <div className="space-y-2">
          {workspaces.map((workspace) => (
            <Card key={workspace.workspaceId._id} className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">{workspace.workspaceId.name}</h4>
                  <p className="text-sm text-zinc-500 capitalize">{workspace.role}</p>
                </div>
                {/* <Button variant="ghost" size="sm">Switch</Button> */}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Family Members Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-medium text-zinc-800">
            Family members ({workspaceMembers.length})
          </h3>
        </div>
        <div className="space-y-2">
          {workspaceMembers.map((member) => {
            // Find existing relationship if any
            const relationship = currentUser?.workspaces?.[0]?.familyRelations?.find(
              (relation: any) => relation.relatedUser.toString() === member.userId
            );

            return (
              <div key={member.userId} className="flex items-center justify-between p-2 rounded-lg hover:bg-zinc-50">
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={member.profileImage} />
                    <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium text-zinc-800">{member.name}</p>
                    <p className="text-xs text-zinc-500">
                      {relationship ? (
                        <span className="text-[#3B35C3]">{relationship.relationshipType}</span>
                      ) : (
                        member.role
                      )}
                    </p>
                  </div>
                </div>
                <Dialog open={isSettingRelation && selectedMember?.userId === member.userId} onOpenChange={(open) => {
                  setIsSettingRelation(open);
                  if (!open) setSelectedMember(null);
                }}>
                  <DialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedMember(member);
                        setIsSettingRelation(true);
                      }}
                    >
                      {relationship ? 'Change Relation' : 'Set Relation'}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Set Relationship with {member.name}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <Select onValueChange={(value) => handleSetRelation(member.userId, value)}>
                        <SelectTrigger>
                          <SelectValue placeholder={relationship ? relationship.relationshipType : "Select relationship"} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sibling">Sibling</SelectItem>
                          <SelectItem value="parent">Parent</SelectItem>
                          <SelectItem value="child">Child</SelectItem>
                          <SelectItem value="spouse">Spouse</SelectItem>
                          <SelectItem value="cousin">Cousin</SelectItem>
                          <SelectItem value="aunt">Aunt</SelectItem>
                          <SelectItem value="uncle">Uncle</SelectItem>
                          <SelectItem value="niece">Niece</SelectItem>
                          <SelectItem value="nephew">Nephew</SelectItem>
                          <SelectItem value="grandparent">Grandparent</SelectItem>
                          <SelectItem value="grandchild">Grandchild</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            );
          })}
        </div>
      </div>

      {/* Invite Family Members Section */}
          {workspaces.length > 0 && (
          <Card className="bg-zinc-50 border-zinc-200">
        <CardHeader>
          <CardTitle className="text-sm text-zinc-800">Lineage looking bleak, invite the fam</CardTitle>
        </CardHeader>
        <CardContent>
          <Button className="w-full bg-black text-white hover:bg-zinc-800" size="sm">
            Invite
          </Button>
        </CardContent>
      </Card>
      )}

      {/* Chat Interface */}
      <div className="mt-6 space-y-6 flex flex-col gap-4 h-full">
        <div className="space-y-6">
          <div className="bg-zinc-100 text-black rounded-2xl p-4 text-[13px] w-fit">
            Ask facts about the family
          </div>
          <div className="bg-[#F0EFFF] rounded-2xl p-4 text-[13px] text-[#3B35C3] w-fit ml-auto">
            Who posted the first photo?
          </div>
        </div>

        <div className="mt-[150px] mb-0">
          <Input 
            placeholder="Ask about the family..." 
            className="border-[#BDBDBD] border-[0.5px] bg-[#F0EFFF]/[0.53] border-none text-zinc-600 placeholder:text-zinc-400 rounded-2xl p-6 min-h-[100px] focus:outline-none text-[13px]"
          />
        </div>

        <div className="flex items-center justify-end gap-2 mt-8">
          <p className="text-base text-zinc-800">Fish for the facts!</p>
          <img 
            src="/dashboard/fishing.png" 
            alt="Fish for the facts!" 
            className="w-32 h-auto"
          />
        </div>
      </div>
    </div>
  );
} 