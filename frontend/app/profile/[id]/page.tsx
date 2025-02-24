"use client"

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from 'date-fns';
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { ResizablePanel, ResizablePanelGroup, ResizableHandle } from "@/components/ui/resizable";
import { RightDashboard } from '@/components/RightDashboard';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSession, signOut } from "next-auth/react";
import { FileImage, FileText, Calendar } from "lucide-react";

interface UserData {
  id: string;
  email: string;
  name: string;
  profileImage: string;
  occupation: string;
  phoneNumber: string;
  birthDay: string;
  maritalStatus: string;
  location: string;
  bio: string;
  interests: string[];
  milestones: Array<{
    _id: string;
    date: string;
    title: string;
    description: string;
  }>;
  familyRole: string;
  contributions: any[];
  settings: any;
  age?: string;
  gender?: string;
}

interface UserResponse {
  success: boolean;
  error?: string;
  user: UserData;
}

export default function SettingsPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const userId = params.id as string;
  const [isLoading, setIsLoading] = useState(false);
  const [userDetails, setUserDetails] = useState<UserResponse | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [formData, setFormData] = useState<Partial<UserData>>({});
  const [currentUser, setCurrentUser] = useState<UserResponse | null>(null);

  // Fetch current user's details for the sidebar
  useEffect(() => {
    const fetchCurrentUser = async () => {
      if (session?.user?.email) {
        try {
          const response = await fetch(`/api/users/email/${encodeURIComponent(session.user.email)}`);
          const data = await response.json();
          if (data.success) {
            setCurrentUser(data);
          }
        } catch (error) {
          console.error('Error fetching current user:', error);
        }
      }
    };
    fetchCurrentUser();
  }, [session]);

  // Just fetch user details when component mounts or ID changes
  useEffect(() => {
    if (userId) {
      fetchUserDetails();
    }
  }, [userId]);

  const handleNavigation = (path: string) => {
    if (path === 'settings') {
      router.push(`/settings/${userId}`);
    } else {
      router.push(`/${path}`);
    }
  };

  const handleInputChange = (field: keyof UserData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const fetchUserDetails = async () => {
    if (!userId) {
      console.log('No userId available');
      return;
    }

    console.log("USER ID", userId)
    
    setIsLoading(true);
    try {
      const endpoint = `/api/users/${userId}`;
      console.log("USER ID", userId)
      console.log('Fetching user details from:', endpoint);
      
      const response = await fetch(endpoint);
      const data: UserResponse = await response.json();
      console.log('Received user data:', data);
      
      if (data.success && data.user) {
        // Format dates and process data
        const updatedUser = { ...data.user };
        
        if (updatedUser.birthDay) {
          updatedUser.birthDay = new Date(updatedUser.birthDay).toISOString().split('T')[0];
        }
        
        // Calculate age if birthDay exists
        if (updatedUser.birthDay) {
          const birthDate = new Date(updatedUser.birthDay);
          const today = new Date();
          let age = today.getFullYear() - birthDate.getFullYear();
          const monthDiff = today.getMonth() - birthDate.getMonth();
          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
          }
          updatedUser.age = age.toString();
        }

        setUserDetails({ ...data, user: updatedUser });
      } else {
        console.error('Failed to fetch user:', data.error);
        setUserDetails({
          success: false,
          error: data.error || 'Failed to fetch user data',
          user: {
            id: userId,
            email: '',
            name: 'User Not Found',
            profileImage: '',
            occupation: '',
            phoneNumber: '',
            birthDay: '',
            maritalStatus: '',
            location: '',
            bio: '',
            interests: [],
            milestones: [],
            familyRole: '',
            contributions: [],
            settings: {}
          }
        });
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      setUserDetails({
        success: false,
        error: 'Failed to fetch user data',
        user: {
          id: userId,
          email: '',
          name: 'Error Loading Profile',
          profileImage: '',
          occupation: '',
          phoneNumber: '',
          birthDay: '',
          maritalStatus: '',
          location: '',
          bio: '',
          interests: [],
          milestones: [],
          familyRole: '',
          contributions: [],
          settings: {}
        }
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Check if current user is viewing their own profile based on email match
  const isCurrentUser = userDetails?.user?.email === session?.user?.email;
  const canEdit = isCurrentUser;

  // Add debug log for render

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B35C3]"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      <DashboardSidebar 
        activePage="settings"
        onNavigate={handleNavigation}
        userName={currentUser?.user?.name?.split(' ')[0] || session?.user?.name?.split(' ')[0] || "User"}
        rewardPoints={currentUser?.user?.contributions?.length || 0}
      />
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={80} minSize={30}>
          <div className="flex-1 flex flex-col bg-white h-screen pb-10">
            <div className="p-6 border-b border-[#DDDDDD] bg-white flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-semibold text-zinc-800">
                  {isCurrentUser ? 'Account Settings' : `${userDetails?.user?.name}'s Profile`}
                </h1>
                <p className="text-sm text-zinc-500">
                  {isCurrentUser 
                    ? 'Manage your personal information and preferences'
                    : `Viewing family member profile${userDetails?.user?.familyRole ? ` • ${userDetails.user.familyRole}` : ''}`}
                </p>
              </div>
         
            </div>

            <div 
              className="flex-1 p-6 bg-[#F0EFFF]/[0.1] text-black overflow-y-auto"
              style={{
                msOverflowStyle: 'none',
                scrollbarWidth: 'none',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              <style jsx>{`
                div::-webkit-scrollbar {
                  display: none;
                }
              `}</style>
              <div className="max-w-3xl space-y-6">
                {/* General Section */}
                <div className="space-y-3">
                  <h2 className="text-lg font-medium text-zinc-800">General</h2>
                  <Card className="p-6 border border-[#DDDDDD] border-[0.5px] bg-white shadow-none rounded-xl">
                    <div className="flex items-start gap-4 mb-6">
                      <Avatar className="h-20 w-20 border-2 border-[#F0EFFF]">
                        {userDetails?.user?.profileImage ? (
                          <AvatarImage
                            src={userDetails.user.profileImage}
                            alt={userDetails.user.name || "Profile"}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <AvatarFallback className="bg-[#F0EFFF] text-[#3B35C3]">
                            {userDetails?.user?.name?.split(' ').map((n: string) => n[0]).join('') || 'U'}
                          </AvatarFallback>
                        )}
                      </Avatar>
                      <div className="flex-1">
                        <h3 className="text-base font-medium text-zinc-800 mb-1">Profile Picture</h3>
                        <p className="text-sm text-zinc-500 mb-2">This will be displayed on your profile</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4 bg-white text-black">
                      <div>
                        <Label htmlFor="fullName" className="text-zinc-600">Full Name</Label>
                        <Input 
                          id="fullName" 
                          value={formData.name || userDetails?.user?.name || ""} 
                          disabled={!isEditMode}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          className="mt-1.5 border-[#DDDDDD] bg-white text-black border-[0.5px] focus:ring-[#3B35C3] focus:border-[#3B35C3] disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <Label htmlFor="occupation" className="text-zinc-600">Occupation</Label>
                        <Input 
                          id="occupation" 
                          value={formData.occupation || userDetails?.user?.occupation || ""} 
                          disabled={!isEditMode}
                          onChange={(e) => handleInputChange('occupation', e.target.value)}
                          className="mt-1.5 border-[#DDDDDD] bg-white text-black border-[0.5px] focus:ring-[#3B35C3] focus:border-[#3B35C3] disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Contact Information */}
                <div className="space-y-3">
                  <h2 className="text-lg font-medium text-zinc-800">Contact Information</h2>
                  <Card className="p-6 border border-[#DDDDDD] border-[0.5px] bg-white shadow-none rounded-xl space-y-4">
                    <div>
                      <Label htmlFor="email" className="text-zinc-600">Email</Label>
                      <Input 
                        id="email" 
                        type="email" 
                        value={userDetails?.user?.email || ""} 
                        disabled={!isEditMode}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="mt-1.5 border-[#DDDDDD] bg-white text-black border-[0.5px] focus:ring-[#3B35C3] focus:border-[#3B35C3] disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-zinc-600">Phone Number</Label>
                      <Input 
                        id="phone" 
                        type="tel" 
                        value={userDetails?.user?.phoneNumber || ""} 
                        disabled={!isEditMode}
                        onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                        className="mt-1.5 border-[#DDDDDD] bg-white text-black border-[0.5px] focus:ring-[#3B35C3] focus:border-[#3B35C3] disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                      />
                    </div>
                  </Card>
                </div>

                {/* Personal Details */}
                <div className="space-y-3">
                  <h2 className="text-lg font-medium text-zinc-800">Personal Details</h2>
                  <Card className="p-6 border border-[#DDDDDD] border-[0.5px] bg-white shadow-none rounded-xl space-y-4">
                    <div>
                      <Label htmlFor="birthDay" className="text-zinc-600">Birth Day</Label>
                      <Input 
                        id="birthDay" 
                        type="date" 
                        value={userDetails?.user?.birthDay ? new Date(userDetails.user.birthDay).toISOString().split('T')[0] : ""} 
                        disabled={!isEditMode}
                        onChange={(e) => handleInputChange('birthDay', e.target.value)}
                        className="mt-1.5 border-[#DDDDDD] bg-white text-black border-[0.5px] focus:ring-[#3B35C3] focus:border-[#3B35C3] disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <Label htmlFor="maritalStatus" className="text-zinc-600">Marital Status</Label>
                      <Select 
                        value={formData.maritalStatus || userDetails?.user?.maritalStatus || "single"}
                        disabled={!isEditMode}
                        onValueChange={(value) => handleInputChange('maritalStatus', value)}
                      >
                        <SelectTrigger className="mt-1.5 border-[#DDDDDD] bg-white text-black border-[0.5px] focus:ring-[#3B35C3] focus:border-[#3B35C3]">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="single">Single</SelectItem>
                          <SelectItem value="married">Married</SelectItem>
                          <SelectItem value="divorced">Divorced</SelectItem>
                          <SelectItem value="widowed">Widowed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="location" className="text-zinc-600">Location</Label>
                      <Input 
                        id="location" 
                        value={formData.location || userDetails?.user?.location || ""} 
                        disabled={!isEditMode}
                        onChange={(e) => handleInputChange('location', e.target.value)}
                        className="mt-1.5 border-[#DDDDDD] bg-white text-black border-[0.5px] focus:ring-[#3B35C3] focus:border-[#3B35C3] disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <Label htmlFor="gender" className="text-zinc-600">Gender</Label>
                      <Select 
                        value={formData.gender || userDetails?.user?.gender || ""}
                        disabled={!isEditMode}
                        onValueChange={(value) => handleInputChange('gender', value)}
                      >
                        <SelectTrigger className="mt-1.5 border-[#DDDDDD] bg-white text-black border-[0.5px] focus:ring-[#3B35C3] focus:border-[#3B35C3]">
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="non-binary">Non-binary</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                          <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </Card>
                </div>

                {/* About Me Section */}
                <div className="space-y-3">
                  <h2 className="text-lg font-medium text-zinc-800">About Me</h2>
                  <Card className="p-6 border border-[#DDDDDD] border-[0.5px] bg-white shadow-none rounded-xl space-y-4">
                    <div>
                      <Label htmlFor="bio" className="text-zinc-600">Bio</Label>
                      <textarea 
                        id="bio" 
                        rows={4}
                        value={formData.bio || userDetails?.user?.bio || ""}
                        disabled={!isEditMode}
                        onChange={(e) => handleInputChange('bio', e.target.value)}
                        className="w-full mt-1.5 p-3 border-[#DDDDDD] bg-white text-black border-[0.5px] rounded-md focus:ring-[#3B35C3] focus:border-[#3B35C3] disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                      />
                    </div>
                  </Card>
                </div>

                {/* Interests Section */}
                <div className="space-y-3">
                  <h2 className="text-lg font-medium text-zinc-800">Interests</h2>
                  <Card className="p-6 border border-[#DDDDDD] border-[0.5px] bg-white shadow-none rounded-xl space-y-4">
                    <div>
                      <Label htmlFor="interests" className="text-zinc-600">Family Activities & Hobbies</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {(userDetails?.user?.interests || []).map((interest: string) => (
                          <div 
                            key={interest} 
                            className="px-3 py-1 bg-[#F0EFFF] text-[#3B35C3] rounded-full text-sm flex items-center gap-2"
                          >
                            {interest}
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Family Milestones */}
                <div className="space-y-3">
                  <h2 className="text-lg font-medium text-zinc-800">Family Milestones</h2>
                  <Card className="p-6 border border-[#DDDDDD] border-[0.5px] bg-white shadow-none rounded-xl space-y-4">
                    <div className="space-y-4">
                      {userDetails?.user?.milestones?.map((milestone) => (
                        <div key={milestone._id} className="flex items-start gap-4 group relative">
                          <div className="text-sm font-medium text-[#3B35C3] min-w-[60px]">
                            {format(new Date(milestone.date), 'MMM d')}
                          </div>
                          <div className="flex-1">
                            <h4 className="text-sm font-medium text-zinc-800">{milestone.title}</h4>
                            <p className="text-sm text-zinc-500">{milestone.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>

                {/* Recent Contributions */}
                <div className="space-y-3">
                  <h2 className="text-lg font-medium text-zinc-800">Recent Contributions</h2>
                  <Card className="p-6 border border-[#DDDDDD] border-[0.5px] bg-white shadow-none rounded-xl space-y-4">
                    <div>
                      <Label htmlFor="contributions" className="text-zinc-600">Family Activities & Contributions</Label>
                      <div className="mt-2 space-y-2">
                        {(userDetails?.user?.contributions || []).map((contribution: string, index: number) => (
                          <div key={index} className="flex items-center gap-2 text-sm text-zinc-600">
                            {index === 0 && <FileImage size={16} className="text-[#3B35C3]" />}
                            {index === 1 && <FileText size={16} className="text-[#3B35C3]" />}
                            {index === 2 && <Calendar size={16} className="text-[#3B35C3]" />}
                            <span>{contribution}</span>
                          </div>
                        ))}
                        {(!userDetails?.user?.contributions || userDetails.user.contributions.length === 0) && (
                          <div className="text-sm text-zinc-500">No recent contributions</div>
                        )}
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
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
            userName={currentUser?.user?.name?.split(' ')[0] || session?.user?.name?.split(' ')[0] || "User"}
            userAvatar={currentUser?.user?.profileImage || ""}
            userRole={currentUser?.user?.familyRole || "Member"}
            familyMemberCount={0}
            onInvite={() => {}}
            onSendMessage={() => {}}
          />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
} 