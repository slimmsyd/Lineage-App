"use client";

console.log("Dashboard component file loaded");

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import {
  Trash2,
  Settings,
  Plus,
  FileText,
  Users,
  Calendar as CalendarIcon,
  ChevronDown,
  Folder,
  GitBranch,
  Crown,
  FileImage,
  FileVideo,
  Upload,
} from "lucide-react";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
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
import { useState, useEffect } from "react";
import { useArweaveUpload } from "@/hooks/useArweaveUpload";
import { useRouter, usePathname } from "next/navigation";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { UserDetails } from "@/types/user";
import { useUserDetails } from "@/hooks/useUserDetails";
import { useWorkspaceAssets } from "@/hooks/useUserImages";
import { RightDashboard } from "@/components/RightDashboard";
import { useSession } from "next-auth/react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { Calendar } from "@/components/ui/calendar";
import { Check, ChevronsUpDown, MapPin, BookOpen, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import Media from '@/app/api/models/Media';
import Workspace from '@/app/api/models/Workspace';
import { ImageDetailDialog } from '@/components/ImageDetailDialog';

interface MediaAsset {
  id: string;
  url: string;
  filename: string;
  uploadDate: string;
  contentType: string;
  metadata?: {
    type?: string;
    description?: string;
    location?: string;
    people?: string[];
    date?: string;
    story?: string;
    storage?: string;
    size?: number;
  };
}

interface TransactionDetails {
  id: string;
  status: string;
  timestamp: string;
  size: number;
  type: string;
}

interface WorkspaceDetails {
  _id: string;
  workspaceId: string;
  role?: string;
  joinedAt?: string;
}

export default function Dashboard() {
  const { data: session } = useSession();
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadStatus, setUploadStatus] = useState<{ [key: string]: string }>(
    {}
  );
  const [isLoading, setIsLoading] = useState(false);
  const [transactions, setTransactions] = useState<{
    [key: string]: TransactionDetails;
  }>({});

  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);

  console.log("[Dashboard] Current session:", session);
  console.log("[Dashboard] Current userDetails:", userDetails);

  // Add effect to log userDetails changes
  useEffect(() => {
    console.log("[Dashboard] userDetails changed:", {
      hasUser: !!userDetails?.user,
      workspaceId: userDetails?.user?.workspaces?.[0]?.workspaceId
    });
  }, [userDetails]);

  const { uploadFile, uploadProgress, isUploading, error: uploadError, setError } = useArweaveUpload({
    userId: userDetails?.user?._id || "",
    familyId: userDetails?.user?.workspaces?.[0]?.workspaceId || "",
  });

  const workspaceId = userDetails?.user?.workspaces?.[0]?.workspaceId;
  const { assets, isLoading: assetsLoading, error: assetsError, deleteAsset } = useWorkspaceAssets(workspaceId);


  
  useEffect(() => {
    console.log("[Dashboard] Assets loaded:", {
      count: assets.length,
      loading: assetsLoading,
      error: assetsError
    });
    console.log("[Dashboard] Assets:", assets);
  }, [assets, assetsLoading, assetsError]);

  // Log workspace ID changes
  useEffect(() => {
    console.log("[Dashboard] workspaceId updated:", workspaceId);
  }, [workspaceId]);

  console.log("[Dashboard] Images loading state:", assetsLoading);
  console.log("[Dashboard] Images error state:", assetsError);
  console.log("[Dashboard] Number of images:", assets.length);

  const [selectedContentType, setSelectedContentType] = useState<string>("image");
  const [metadata, setMetadata] = useState({
    people: [] as { id: string; name: string }[],
    date: null as Date | null,
    location: "",
    description: "",
    story: ""
  });
  const [familyMembers, setFamilyMembers] = useState<Array<{ id: string; name: string; email: string }>>([]);
  const [openCalendar, setOpenCalendar] = useState(false);
  const [openPeopleSelector, setOpenPeopleSelector] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<MediaAsset | null>(null);
  
  const fetchUserDetails = async () => {
    setIsLoading(true);
    try {
      const email = session?.user?.email;
      if (!email) {
        console.error('No email found in session');
        return;
      }

      // First try to get the current user
      const response = await fetch('/api/users/current?email=' + encodeURIComponent(email));
      const data = await response.json();

      if (data.success) {
        setUserDetails(data);
      } else {
        // If current user endpoint fails, fallback to email endpoint
        const fallbackResponse = await fetch(
          `/api/users/email/${encodeURIComponent(email)}`
        );
        const fallbackData = await fallbackResponse.json();

        if (fallbackData.success) {
          // console.log("User details (fallback):", fallbackData);
          setUserDetails(fallbackData);
        } else {
          console.error("Failed to fetch user:", fallbackData.error);
          setUserDetails({
            exists: false,
            user: {
              id: "",
              _id: "",
              email: email as string,
              name: "User",
              milestones: [],
            },
          });
        }
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      setUserDetails(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user?.email) {
      fetchUserDetails();
    }
  }, [session]); // Only depend on session changes


  useEffect(() => {
    if (userDetails?.user?.id && userDetails?.user?.workspaces?.[0]?.workspaceId) {
      setError(null);
    }



  }, [userDetails]);
  // Fetch family members for auto-suggestion
  useEffect(() => {
    const fetchFamilyMembers = async () => {
      try {
        if (!session?.user?.email) return;
        
        // First get current user's data
        const userResponse = await fetch(`/api/users/email/${session.user.email}`);
        const userData = await userResponse.json();
        
        if (!userData.success) return;
        
        const currentUser = userData.user;
        
        // Fetch workspace data
        const workspaceResponse = await fetch(`/api/workspaces/user/${currentUser.id}`);
        const workspaceData = await workspaceResponse.json();
        
        if (!workspaceData.success) return;
        
        const workspace = workspaceData.workspace;
        
        // Create members list
        const members = workspace.members
          .filter((member: any) => member && (member.userId || member))
          .map((member: any) => {
            try {
              const userData = typeof member.userId === 'object' ? member.userId : member;
              if (!userData) return null;
              
              return {
                id: userData._id || userData.id || 'unknown',
                name: userData.name || 'Unknown Member',
                email: userData.email || ''
              };
            } catch (error) {
              return null;
            }
          })
          .filter(Boolean);
        
        // Add current user if not already in the list
        if (currentUser?.id && !members.find((m: any) => m.id === currentUser.id)) {
          members.push({
            id: currentUser.id,
            name: currentUser.name || 'Current User',
            email: currentUser.email || ''
          });
        }
        
        setFamilyMembers(members);
      } catch (error) {
        console.error('Error fetching family members:', error);
      }
    };
    
    fetchFamilyMembers();
  }, [session]);



  
  // Add workspace ID fetching
  useEffect(() => {
    const fetchWorkspaceId = async () => {
      if (userDetails?.user?.id) {
        try {
          const response = await fetch(`/api/workspaces/user/${userDetails.user.id}`);
          const data = await response.json();
          if (data.success && data.workspace) {
            setUserDetails(prev => ({
              ...prev!,
              user: {
                ...prev!.user,
                workspaces: [{
                  _id: data.workspace._id,
                  workspaceId: data.workspace._id,
                  role: 'member',
                  joinedAt: new Date().toISOString()
                }]
              }
            }));
          }
        } catch (error) {
          console.error('Error fetching workspace ID:', error);
        }
      }
    };

    if (!userDetails?.user?.workspaces?.[0]?.workspaceId) {
      fetchWorkspaceId();
    }
  }, [userDetails?.user?.id]);

  const handleUploadToArweave = async () => {
    // Validate user details and workspace ID
    if (!userDetails?.user?._id) {
      console.error("User ID is not available");
      setError("Please ensure you're logged in to upload files");
      return;
    }

    if (!userDetails?.user?.workspaces?.[0]?.workspaceId) {
      console.error("Workspace ID is not available");
      setError("Please join or create a workspace before uploading files");
      return;
    }

    console.log('Upload initiated with:', {
      userId: userDetails.user._id,
      workspaceId: userDetails.user.workspaces[0].workspaceId,
      filesCount: selectedFiles.length
    });

    for (const file of selectedFiles) {
      try {
        setUploadStatus((prev) => ({ ...prev, [file.name]: "uploading" }));
        
        // Create metadata object
        const fileMetadata = {
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          contentType: selectedContentType,
          people: metadata.people,
          date: metadata.date ? metadata.date.toISOString() : null,
          location: metadata.location,
          description: metadata.description,
          story: metadata.story,
          uploadedAt: new Date().toISOString(),
          userId: userDetails.user._id,
          workspaceId: userDetails.user.workspaces[0].workspaceId
        };
        
        // Upload file with metadata
        const result = await uploadFile(file, fileMetadata);

        if (result.status === "success") {
          setUploadStatus((prev) => ({ ...prev, [file.name]: "success" }));

          // Store transaction details
          setTransactions((prev) => ({
            ...prev,
            [file.name]: {
              id: result.transactionId || '',
              status: "success",
              timestamp: new Date().toISOString(),
              size: file.size,
              type: file.type,
            },
          }));

          // Log detailed information
          console.log("Transaction Details:", {
            fileName: file.name,
            transactionId: result.transactionId,
            fileSize: `${(file.size / 1024).toFixed(2)} KB`,
            fileType: file.type,
            timestamp: new Date().toISOString(),
            metadata: fileMetadata
          });
        } else {
          setUploadStatus((prev) => ({ ...prev, [file.name]: "error" }));
          console.error(`Failed to upload ${file.name}:`, result.message);
        }
      } catch (err) {
        setUploadStatus((prev) => ({ ...prev, [file.name]: "error" }));
        console.error(`Error uploading ${file.name}:`, err);
      }
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setSelectedFiles(Array.from(e.dataTransfer.files));
    }
  };

  const router = useRouter();
  const pathname = usePathname();

  const handleNavigation = (page: string) => {
    router.push(`/${page}`); 
  };

  return (
    <div className="flex h-screen bg-white">
      {/* Left Sidebar */}
      <DashboardSidebar
        activePage="dashboard"
        onNavigate={handleNavigation}
        userName={userDetails?.user?.name?.split(" ")[0] || "User"}
        userAvatar={userDetails?.user?.profileImage || "/dashboard/avatar.jpeg"}
        rewardPoints={0}
      />
      {/* Main Content and Right Sidebar */}
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={80} minSize={30}>
          <div className="flex-1 flex flex-col bg-white">
            <div className="p-2 md:p-4 border-zinc-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex flex-wrap gap-2 md:gap-4">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="default"
                        className="bg-white border-zinc-200 rounded-xl px-3 md:px-4 py-2 text-xs md:text-sm font-normal text-zinc-800"
                      >
                        <FileText className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4" />
                        <span className="hidden md:inline">Type</span>
                        <ChevronDown className="ml-1 md:ml-2 h-3 w-3 md:h-4 md:w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem>Documents</DropdownMenuItem>
                      <DropdownMenuItem>Photos</DropdownMenuItem>
                      <DropdownMenuItem>Videos</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="default"
                        className="bg-white border-zinc-200 rounded-xl px-3 md:px-4 py-2 text-xs md:text-sm font-normal text-zinc-800"
                      >
                        <Users className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4" />
                        <span className="hidden md:inline">People</span>
                        <ChevronDown className="ml-1 md:ml-2 h-3 w-3 md:h-4 md:w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem>Family</DropdownMenuItem>
                      <DropdownMenuItem>Friends</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="default"
                        className="bg-white border-zinc-200 rounded-xl px-3 md:px-4 py-2 text-xs md:text-sm font-normal text-zinc-800"
                      >
                        <Folder className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4" />
                        <span className="hidden md:inline">Date</span>
                        <ChevronDown className="ml-1 md:ml-2 h-3 w-3 md:h-4 md:w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem>Last 7 days</DropdownMenuItem>
                      <DropdownMenuItem>Last 30 days</DropdownMenuItem>
                      <DropdownMenuItem>Last year</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Add Upload Button */}
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      size="sm"
                      className="gap-2 bg-[#3B35C3] text-white hover:bg-[#322DAA] rounded-full px-4 py-2 shadow-sm transition-all duration-200 hover:shadow-md"
                    >
                      <Plus size={16} />
                      <span className="font-medium hidden md:inline">Add Memory</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[520px] rounded-xl border border-zinc-100 shadow-lg bg-white p-0 overflow-hidden">
                    <div className="px-6 pt-6 pb-4">
                      <DialogHeader className="space-y-2 pb-0">
                        <DialogTitle className="text-xl font-semibold text-zinc-900">
                          Preserve Your Legacy
                        </DialogTitle>
                        <DialogDescription className="text-zinc-500 text-sm font-normal">
                          Upload memories that matter. Your family's history, securely stored forever.
                        </DialogDescription>
                      </DialogHeader>
                    </div>

                    <div className="px-6 space-y-5 max-h-[60vh] overflow-y-auto">
                      <div className="space-y-3">
                        <Label className="text-sm font-medium text-zinc-700">Choose Content Type</Label>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="relative">
                            <input 
                              type="radio" 
                              id="image-type" 
                              name="content-type" 
                              className="peer sr-only" 
                              defaultChecked 
                              onChange={() => setSelectedContentType("image")}
                            />
                            <label 
                              htmlFor="image-type" 
                              className="flex items-start gap-3 p-4 rounded-lg border border-zinc-100 bg-white hover:bg-[#F9F9FF] hover:border-[#3B35C3] cursor-pointer transition-all duration-200 peer-checked:border-[#3B35C3] peer-checked:bg-[#F9F9FF] peer-checked:ring-1 peer-checked:ring-[#3B35C3]/10 h-full"
                            >
                              <div className="shrink-0 w-9 h-9 rounded-md bg-[#F0EFFF] flex items-center justify-center">
                                <FileImage size={18} className="text-[#3B35C3]" />
                              </div>
                              <div className="flex flex-col">
                                <span className="font-medium text-zinc-800 text-sm">Image</span>
                                <span className="text-xs text-zinc-500 mt-0.5">Photos, artwork, documents</span>
                              </div>
                              <div className="absolute top-3 right-3 w-4 h-4 rounded-full border border-zinc-200 flex items-center justify-center peer-checked:border-[#3B35C3] peer-checked:bg-[#3B35C3] transition-all duration-200">
                                <div className="w-2 h-2 rounded-full bg-white opacity-0 peer-checked:opacity-100"></div>
                              </div>
                            </label>
                          </div>
                          
                          <div className="relative">
                            <input 
                              type="radio" 
                              id="video-type" 
                              name="content-type" 
                              className="peer sr-only" 
                              onChange={() => setSelectedContentType("video")}
                            />
                            <label 
                              htmlFor="video-type" 
                              className="flex items-start gap-3 p-4 rounded-lg border border-zinc-100 bg-white hover:bg-[#F9F9FF] hover:border-[#3B35C3] cursor-pointer transition-all duration-200 peer-checked:border-[#3B35C3] peer-checked:bg-[#F9F9FF] peer-checked:ring-1 peer-checked:ring-[#3B35C3]/10 h-full"
                            >
                              <div className="shrink-0 w-9 h-9 rounded-md bg-[#F0EFFF] flex items-center justify-center">
                                <FileVideo size={18} className="text-[#3B35C3]" />
                              </div>
                              <div className="flex flex-col">
                                <span className="font-medium text-zinc-800 text-sm">Video</span>
                                <span className="text-xs text-zinc-500 mt-0.5">Family moments, interviews</span>
                              </div>
                              <div className="absolute top-3 right-3 w-4 h-4 rounded-full border border-zinc-200 flex items-center justify-center peer-checked:border-[#3B35C3] peer-checked:bg-[#3B35C3] transition-all duration-200">
                                <div className="w-2 h-2 rounded-full bg-white opacity-0 peer-checked:opacity-100"></div>
                              </div>
                            </label>
                          </div>
                        </div>
                      </div>

                      <div
                        className={`border border-dashed rounded-lg p-6 text-center transition-all duration-200 
                          ${
                            dragActive
                              ? "border-[#3B35C3] bg-[#F9F9FF]"
                              : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50"
                          }`}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                      >
                        <Input
                          type="file"
                          className="hidden"
                          id="file-upload"
                          multiple
                          onChange={(e) => {
                            if (e.target.files && e.target.files.length > 0) {
                              setSelectedFiles(Array.from(e.target.files));
                            }
                          }}
                        />
                        <Label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                          <div className={`w-12 h-12 rounded-md ${dragActive ? 'bg-[#E6E5FF]' : 'bg-[#F0EFFF]'} flex items-center justify-center mb-3 transition-all duration-200`}>
                            <Upload
                              className={`w-5 h-5 ${
                                dragActive ? "text-[#3B35C3]" : "text-[#5D56FF]"
                              }`}
                            />
                          </div>
                          <p className="font-medium text-zinc-800 mb-1 text-sm">
                            {dragActive ? "Drop to upload" : "Upload your files"}
                          </p>
                          <p className="text-xs text-zinc-500">
                            {dragActive
                              ? "We'll take it from here"
                              : "Drag and drop or click to browse"}
                          </p>
                          <p className="text-xs text-zinc-400 mt-2">
                            Supports images, videos, and documents up to 100MB
                          </p>
                        </Label>
                      </div>

                      {/* Metadata Section */}
                      {selectedFiles.length > 0 && (
                        <div className="space-y-4 border border-zinc-100 rounded-lg p-4">
                          <h3 className="text-sm font-medium text-zinc-800">Add Memory Details</h3>
                          
                          {/* People Selector */}
                          <div className="space-y-2">
                            <Label htmlFor="people" className="text-xs font-medium text-zinc-700 flex items-center gap-1.5">
                              <Users size={12} className="text-zinc-400" />
                              People in this memory
                            </Label>
                            
                            <div className="flex flex-wrap gap-1.5 mb-1.5">
                              {metadata.people.map(person => (
                                <Badge 
                                  key={person.id} 
                                  variant="secondary" 
                                  className="bg-[#F0EFFF] text-[#3B35C3] hover:bg-[#E6E5FF] border-none"
                                >
                                  {person.name}
                                  <button 
                                    className="ml-1 text-[#3B35C3] hover:text-[#322DAA]"
                                    onClick={() => setMetadata(prev => ({
                                      ...prev,
                                      people: prev.people.filter(p => p.id !== person.id)
                                    }))}
                                  >
                                    <X size={12} />
                                  </button>
                                </Badge>
                              ))}
                            </div>
                            
                            <Popover open={openPeopleSelector} onOpenChange={setOpenPeopleSelector}>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  role="combobox"
                                  aria-expanded={openPeopleSelector}
                                  className="w-full justify-between h-9 text-xs text-zinc-500 border-zinc-200"
                                >
                                  Select people in this memory
                                  <ChevronsUpDown size={14} className="ml-2 shrink-0 opacity-50" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-full p-0">
                                <Command>
                                  <CommandInput placeholder="Search family members..." className="h-9 text-xs" />
                                  <CommandEmpty>No family member found.</CommandEmpty>
                                  <CommandGroup className="max-h-[200px] overflow-auto">
                                    {familyMembers.map(member => (
                                      <CommandItem
                                        key={member.id}
                                        value={member.name}
                                        onSelect={() => {
                                          // Add person if not already selected
                                          if (!metadata.people.some(p => p.id === member.id)) {
                                            setMetadata(prev => ({
                                              ...prev,
                                              people: [...prev.people, { id: member.id, name: member.name }]
                                            }));
                                          }
                                          setOpenPeopleSelector(false);
                                        }}
                                        className="text-xs"
                                      >
                                        <Check
                                          size={14}
                                          className={cn(
                                            "mr-2",
                                            metadata.people.some(p => p.id === member.id) ? "opacity-100" : "opacity-0"
                                          )}
                                        />
                                        {member.name}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </Command>
                              </PopoverContent>
                            </Popover>
                          </div>
                          
                          {/* Date Picker */}
                          <div className="space-y-2">
                            <Label htmlFor="date" className="text-xs font-medium text-zinc-700 flex items-center gap-1.5">
                              <CalendarIcon size={12} className="text-zinc-400" />
                              When was this memory from? <span className="text-zinc-400 ml-1">(optional)</span>
                            </Label>
                            
                            <Popover open={openCalendar} onOpenChange={setOpenCalendar}>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  className={cn(
                                    "w-full justify-start text-left font-normal h-9 text-xs",
                                    !metadata.date && "text-zinc-500"
                                  )}
                                >
                                  {metadata.date ? format(metadata.date, "PPP") : "Select date"}
                                  {metadata.date && (
                                    <button 
                                      className="ml-auto text-zinc-400 hover:text-zinc-600"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setMetadata(prev => ({ ...prev, date: null }));
                                      }}
                                    >
                                      <X size={14} />
                                    </button>
                                  )}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0 bg-white border border-zinc-200 shadow-lg rounded-md" align="start">
                                <Calendar
                                  mode="single"
                                  selected={metadata.date || undefined}
                                  onSelect={(date) => {
                                    if (date) {
                                      setMetadata(prev => ({ ...prev, date }));
                                    }
                                    setOpenCalendar(false);
                                  }}
                                  initialFocus
                                  className="rounded-md border-none"
                                />
                              </PopoverContent>
                            </Popover>
                          </div>
                          
                          {/* Location */}
                          <div className="space-y-2">
                            <Label htmlFor="location" className="text-xs font-medium text-zinc-700 flex items-center gap-1.5">
                              <MapPin size={12} className="text-zinc-400" />
                              Where was this memory from? <span className="text-zinc-400 ml-1">(recommended)</span>
                            </Label>
                            <Input
                              id="location"
                              placeholder="e.g. Home, Paris, Grandma's house"
                              className="h-9 text-xs"
                              value={metadata.location}
                              onChange={(e) => setMetadata(prev => ({ ...prev, location: e.target.value }))}
                            />
                          </div>
                          
                          {/* Description */}
                          <div className="space-y-2">
                            <Label htmlFor="description" className="text-xs font-medium text-zinc-700">
                              Description <span className="text-zinc-400 ml-1">(optional)</span>
                            </Label>
                            <Textarea
                              id="description"
                              placeholder="Add a description to this memory..."
                              className="w-full h-20 px-3 py-2 text-xs rounded-md border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#3B35C3]/20 focus:border-[#3B35C3]/30"
                              value={metadata.description}
                              onChange={(e) => setMetadata(prev => ({ ...prev, description: e.target.value }))}
                            />
                          </div>
                          
                          {/* Story Behind This */}
                          <div className="space-y-2">
                            <Label htmlFor="story" className="text-xs font-medium text-zinc-700 flex items-center gap-1.5">
                              <BookOpen size={12} className="text-zinc-400" />
                              Story behind this memory <span className="text-zinc-400 ml-1">(optional)</span>
                            </Label>
                            <Textarea
                              id="story"
                              placeholder="Share the story behind this memory for future generations..."
                              className="w-full h-32 px-3 py-2 text-xs rounded-md border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#3B35C3]/20 focus:border-[#3B35C3]/30"
                              value={metadata.story}
                              onChange={(e) => setMetadata(prev => ({ ...prev, story: e.target.value }))}
                            />
                            <p className="text-[10px] text-zinc-500 italic">
                              This is a special place to capture the full story and context behind this memory. 
                              Future generations will appreciate knowing the details that made this moment meaningful.
                            </p>
                          </div>
                        </div>
                      )}

                      {selectedFiles.length > 0 && (
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <div className="text-sm font-medium text-zinc-800 flex items-center gap-1.5">
                              <div className="w-4 h-4 rounded-full bg-[#F0EFFF] flex items-center justify-center">
                                <span className="text-[10px] font-medium text-[#3B35C3]">{selectedFiles.length}</span>
                              </div>
                              <span>Selected files</span>
                            </div>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-xs text-zinc-500 hover:text-zinc-800 h-7 px-2 hover:bg-zinc-100"
                              onClick={() => setSelectedFiles([])}
                            >
                              Clear all
                            </Button>
                          </div>
                          <ScrollArea className="h-[140px] w-full rounded-md border border-zinc-100 p-1.5">
                            <div className="space-y-1.5">
                              {selectedFiles.map((file, index) => {
                                const fileType = file.type.startsWith("image/") 
                                  ? "image" 
                                  : file.type.startsWith("video/") 
                                  ? "video" 
                                  : "document";
                                
                                const typeColors = {
                                  image: { bg: "bg-blue-50", text: "text-blue-500", icon: <FileImage size={14} className="text-blue-500" /> },
                                  video: { bg: "bg-purple-50", text: "text-purple-500", icon: <FileVideo size={14} className="text-purple-500" /> },
                                  document: { bg: "bg-green-50", text: "text-green-500", icon: <FileText size={14} className="text-green-500" /> }
                                };
                                
                                return (
                                  <div
                                    key={index}
                                    className="flex items-center justify-between p-2 rounded-md hover:bg-zinc-50 transition-colors duration-200 group"
                                  >
                                    <div className="flex items-center gap-2 overflow-hidden">
                                      <div className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${typeColors[fileType].bg}`}>
                                        {typeColors[fileType].icon}
                                      </div>
                                      <div className="flex flex-col min-w-0">
                                        <span className="text-xs font-medium text-zinc-700 truncate max-w-[200px]">
                                          {file.name}
                                        </span>
                                        <span className="text-[10px] text-zinc-500">
                                          {(file.size / 1024 / 1024).toFixed(2)} MB
                                        </span>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {uploadStatus[file.name] && (
                                        <div className="flex items-center">
                                          <span
                                            className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                                              uploadStatus[file.name] === "success"
                                                ? "bg-green-50 text-green-600"
                                                : uploadStatus[file.name] === "error"
                                                ? "bg-red-50 text-red-600"
                                                : "bg-blue-50 text-blue-600"
                                            }`}
                                          >
                                            {uploadStatus[file.name] === "success" 
                                              ? "Uploaded" 
                                              : uploadStatus[file.name] === "error"
                                              ? "Failed"
                                              : "Uploading..."}
                                          </span>
                                        </div>
                                      )}
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-5 w-5 p-0 rounded-full text-zinc-300 opacity-0 group-hover:opacity-100 hover:text-zinc-700 hover:bg-zinc-200"
                                        onClick={() =>
                                          setSelectedFiles((files) =>
                                            files.filter((_, i) => i !== index)
                                          )
                                        }
                                      >
                                        <Trash2 size={10} />
                                      </Button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </ScrollArea>
                        </div>
                      )}
                    </div>

                    <DialogFooter className="flex flex-col gap-4 px-6 py-5 border-t border-zinc-100 bg-white">
                      <div className="flex items-start gap-3 p-3 rounded-md bg-[#F9F9FF] border border-[#EEEEFF]">
                        <div className="mt-0.5 text-[#3B35C3]">
                          <GitBranch size={14} />
                        </div>
                        <p className="text-xs text-[#3B35C3] leading-relaxed">
                          Your memories will be permanently preserved on the blockchain, ensuring they remain intact for generations to come.
                        </p>
                      </div>
                      
                      {uploadProgress && (
                        <div className="w-full">
                          <div className="flex justify-between text-xs text-zinc-500 mb-1.5">
                            <span>Uploading to blockchain...</span>
                            <span className="font-medium">{uploadProgress.progress.toFixed(0)}%</span>
                          </div>
                          <div className="w-full bg-zinc-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-[#3B35C3] h-1.5 rounded-full transition-all duration-300"
                              style={{ width: `${uploadProgress.progress}%` }}
                            />
                          </div>
                        </div>
                      )}
                      
                      {uploadError && (
                        <div className="flex items-start gap-2 p-2 rounded bg-red-50 text-red-600">
                          <div className="shrink-0 mt-0.5">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M12 9V14M12 17.5V18M6.6 20H17.4C18.8 20 19.5 20 19.9 19.6C20.3 19.3 20.5 18.7 20.4 17.3L19.6 6.3C19.5 5.1 19.5 4.5 19.1 4.1C18.7 3.7 18.1 3.7 16.9 3.7H7.1C5.9 3.7 5.3 3.7 4.9 4.1C4.5 4.5 4.5 5.1 4.4 6.3L3.6 17.3C3.5 18.7 3.7 19.3 4.1 19.6C4.5 20 5.2 20 6.6 20Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </div>
                          <p className="text-xs">{uploadError}</p>
                        </div>
                      )}
                      
                      <div className="flex justify-end gap-3 mt-1">
                        <DialogTrigger asChild>
                          <Button variant="outline" className="rounded-md px-4 py-2 text-sm font-medium h-9 border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900">Cancel</Button>
                        </DialogTrigger>
                        <Button
                          className="bg-[#3B35C3] text-white hover:bg-[#322DAA] rounded-md px-4 py-2 text-sm font-medium h-9 transition-colors duration-200 shadow-sm hover:shadow"
                          onClick={handleUploadToArweave}
                          disabled={
                            isUploading || 
                            selectedFiles.length === 0 || 
                            !userDetails?.user?._id || 
                            !userDetails?.user?.workspaces?.[0]?._id
                          }
                        >
                          {isUploading ? (
                            <div className="flex items-center gap-2">
                              <div className="animate-spin h-3 w-3 border-2 border-white border-t-transparent rounded-full"></div>
                              <span>Uploading...</span>
                            </div>
                          ) : !userDetails?.user?._id ? (
                            "Please log in"
                          ) : !userDetails?.user?.workspaces?.[0]?._id ? (
                            "Join workspace"
                          ) : (
                            "Preserve Forever"
                          )}
                        </Button>
                      </div>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            <div className="flex-1 p-2 md:p-4 flex flex-col">
              {assetsLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-spin h-6 w-6 border-2 border-[#3B35C3] border-t-transparent rounded-full"></div>
                </div>
              ) : assets && assets.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {assets.map((asset) => (
                    <div
                      key={asset.id}
                      className="relative group aspect-square rounded-lg overflow-hidden border border-zinc-100 bg-white hover:border-[#3B35C3]/20 transition-all duration-200 cursor-pointer"
                      onClick={() => setSelectedAsset(asset)}
                    >
                      {asset.contentType.startsWith('image') ? (
                        <div className="relative w-full h-full">
                          <img
                            src={asset.url}
                            alt={asset.metadata?.description || asset.filename}
                            className="w-full h-full object-cover"
                          />
                          {/* Hover Overlay */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300">
                            <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                              <div className="space-y-2">
                                <h3 className="text-sm font-medium truncate">
                                  {asset.filename}
                                </h3>
                                <div className="flex items-center gap-2 text-xs text-white/80">
                                  {asset.metadata?.date && (
                                    <div className="flex items-center gap-1">
                                      <Calendar className="w-3 h-3" />
                                      <span>{new Date(asset.metadata.date).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric'
                                      })}</span>
                                    </div>
                                  )}
                                  {asset.metadata?.location && (
                                    <>
                                      <span>•</span>
                                      <div className="flex items-center gap-1">
                                        <MapPin className="w-3 h-3" />
                                        <span>{asset.metadata.location}</span>
                                      </div>
                                    </>
                                  )}
                                </div>
                                {asset.metadata?.people && asset.metadata.people.length > 0 && (
                                  <div className="flex items-center gap-1 text-xs text-white/80 mt-1">
                                    <Users className="w-3 h-3" />
                                    <span>{asset.metadata.people.length} people</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : asset.contentType.startsWith('video/') ? (
                        <video
                          src={asset.metadata?.renderUrl || asset.url}
                          className="w-full h-full object-cover"
                          controls
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-zinc-50">
                          <FileText className="w-8 h-8 text-zinc-400" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center">
                  <h2 className="text-lg md:text-xl font-semibold mb-2 text-zinc-800">
                    Uh, Oh! Your Legacy is empty
                  </h2>
                  <div className="mb-4">
                    <img
                      src="/dashboard/Chest.png"
                      alt="Empty chest illustration"
                      className="w-48 md:w-64 h-auto"
                    />
                  </div>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        className="gap-2 bg-[#F0EFFF] text-[#3B35C3] hover:bg-[#E6E5FF] hover:text-[#3B35C3] rounded-full px-6 py-2.5 shadow-sm transition-all duration-200 hover:shadow-md"
                      >
                        <Plus size={16} className="animate-pulse" />
                        <span className="font-medium">Add to Legacy</span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[520px] rounded-xl border border-zinc-100 shadow-lg bg-white p-0 overflow-hidden">
                      <div className="px-6 pt-6 pb-4">
                        <DialogHeader className="space-y-2 pb-0">
                          <DialogTitle className="text-xl font-semibold text-zinc-900">
                            Preserve Your Legacy
                          </DialogTitle>
                          <DialogDescription className="text-zinc-500 text-sm font-normal">
                            Upload memories that matter. Your family's history, securely stored forever.
                          </DialogDescription>
                        </DialogHeader>
                      </div>

                      <div className="px-6 space-y-5 max-h-[60vh] overflow-y-auto">
                        <div className="space-y-3">
                          <Label className="text-sm font-medium text-zinc-700">Choose Content Type</Label>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="relative">
                              <input 
                                type="radio" 
                                id="image-type" 
                                name="content-type" 
                                className="peer sr-only" 
                                defaultChecked 
                                onChange={() => setSelectedContentType("image")}
                              />
                              <label 
                                htmlFor="image-type" 
                                className="flex items-start gap-3 p-4 rounded-lg border border-zinc-100 bg-white hover:bg-[#F9F9FF] hover:border-[#3B35C3] cursor-pointer transition-all duration-200 peer-checked:border-[#3B35C3] peer-checked:bg-[#F9F9FF] peer-checked:ring-1 peer-checked:ring-[#3B35C3]/10 h-full"
                              >
                                <div className="shrink-0 w-9 h-9 rounded-md bg-[#F0EFFF] flex items-center justify-center">
                                  <FileImage size={18} className="text-[#3B35C3]" />
                                </div>
                                <div className="flex flex-col">
                                  <span className="font-medium text-zinc-800 text-sm">Image</span>
                                  <span className="text-xs text-zinc-500 mt-0.5">Photos, artwork, documents</span>
                                </div>
                                <div className="absolute top-3 right-3 w-4 h-4 rounded-full border border-zinc-200 flex items-center justify-center peer-checked:border-[#3B35C3] peer-checked:bg-[#3B35C3] transition-all duration-200">
                                  <div className="w-2 h-2 rounded-full bg-white opacity-0 peer-checked:opacity-100"></div>
                                </div>
                              </label>
                            </div>
                            
                            <div className="relative">
                              <input 
                                type="radio" 
                                id="video-type" 
                                name="content-type" 
                                className="peer sr-only" 
                                onChange={() => setSelectedContentType("video")}
                              />
                              <label 
                                htmlFor="video-type" 
                                className="flex items-start gap-3 p-4 rounded-lg border border-zinc-100 bg-white hover:bg-[#F9F9FF] hover:border-[#3B35C3] cursor-pointer transition-all duration-200 peer-checked:border-[#3B35C3] peer-checked:bg-[#F9F9FF] peer-checked:ring-1 peer-checked:ring-[#3B35C3]/10 h-full"
                              >
                                <div className="shrink-0 w-9 h-9 rounded-md bg-[#F0EFFF] flex items-center justify-center">
                                  <FileVideo size={18} className="text-[#3B35C3]" />
                                </div>
                                <div className="flex flex-col">
                                  <span className="font-medium text-zinc-800 text-sm">Video</span>
                                  <span className="text-xs text-zinc-500 mt-0.5">Family moments, interviews</span>
                                </div>
                                <div className="absolute top-3 right-3 w-4 h-4 rounded-full border border-zinc-200 flex items-center justify-center peer-checked:border-[#3B35C3] peer-checked:bg-[#3B35C3] transition-all duration-200">
                                  <div className="w-2 h-2 rounded-full bg-white opacity-0 peer-checked:opacity-100"></div>
                                </div>
                              </label>
                            </div>
                          </div>
                        </div>

                        <div
                          className={`border border-dashed rounded-lg p-6 text-center transition-all duration-200 
                            ${
                              dragActive
                                ? "border-[#3B35C3] bg-[#F9F9FF]"
                                : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50"
                            }`}
                          onDragEnter={handleDrag}
                          onDragLeave={handleDrag}
                          onDragOver={handleDrag}
                          onDrop={handleDrop}
                        >
                          <Input
                            type="file"
                            className="hidden"
                            id="file-upload"
                            multiple
                            onChange={(e) => {
                              if (e.target.files && e.target.files.length > 0) {
                                setSelectedFiles(Array.from(e.target.files));
                              }
                            }}
                          />
                          <Label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                            <div className={`w-12 h-12 rounded-md ${dragActive ? 'bg-[#E6E5FF]' : 'bg-[#F0EFFF]'} flex items-center justify-center mb-3 transition-all duration-200`}>
                              <Upload
                                className={`w-5 h-5 ${
                                  dragActive ? "text-[#3B35C3]" : "text-[#5D56FF]"
                                }`}
                              />
                            </div>
                            <p className="font-medium text-zinc-800 mb-1 text-sm">
                              {dragActive ? "Drop to upload" : "Upload your files"}
                            </p>
                            <p className="text-xs text-zinc-500">
                              {dragActive
                                ? "We'll take it from here"
                                : "Drag and drop or click to browse"}
                            </p>
                            <p className="text-xs text-zinc-400 mt-2">
                              Supports images, videos, and documents up to 100MB
                            </p>
                          </Label>
                        </div>

                        {/* Metadata Section */}
                        {selectedFiles.length > 0 && (
                          <div className="space-y-4 border border-zinc-100 rounded-lg p-4">
                            <h3 className="text-sm font-medium text-zinc-800">Add Memory Details</h3>
                            
                            {/* People Selector */}
                            <div className="space-y-2">
                              <Label htmlFor="people" className="text-xs font-medium text-zinc-700 flex items-center gap-1.5">
                                <Users size={12} className="text-zinc-400" />
                                People in this memory
                              </Label>
                              
                              <div className="flex flex-wrap gap-1.5 mb-1.5">
                                {metadata.people.map(person => (
                                  <Badge 
                                    key={person.id} 
                                    variant="secondary" 
                                    className="bg-[#F0EFFF] text-[#3B35C3] hover:bg-[#E6E5FF] border-none"
                                  >
                                    {person.name}
                                    <button 
                                      className="ml-1 text-[#3B35C3] hover:text-[#322DAA]"
                                      onClick={() => setMetadata(prev => ({
                                        ...prev,
                                        people: prev.people.filter(p => p.id !== person.id)
                                      }))}
                                    >
                                      <X size={12} />
                                    </button>
                                  </Badge>
                                ))}
                              </div>
                              
                              <Popover open={openPeopleSelector} onOpenChange={setOpenPeopleSelector}>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={openPeopleSelector}
                                    className="w-full justify-between h-9 text-xs text-zinc-500 border-zinc-200"
                                  >
                                    Select people in this memory
                                    <ChevronsUpDown size={14} className="ml-2 shrink-0 opacity-50" />
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-full p-0">
                                  <Command>
                                    <CommandInput placeholder="Search family members..." className="h-9 text-xs" />
                                    <CommandEmpty>No family member found.</CommandEmpty>
                                    <CommandGroup className="max-h-[200px] overflow-auto">
                                      {familyMembers.map(member => (
                                        <CommandItem
                                          key={member.id}
                                          value={member.name}
                                          onSelect={() => {
                                            // Add person if not already selected
                                            if (!metadata.people.some(p => p.id === member.id)) {
                                              setMetadata(prev => ({
                                                ...prev,
                                                people: [...prev.people, { id: member.id, name: member.name }]
                                              }));
                                            }
                                            setOpenPeopleSelector(false);
                                          }}
                                          className="text-xs"
                                        >
                                          <Check
                                            size={14}
                                            className={cn(
                                              "mr-2",
                                              metadata.people.some(p => p.id === member.id) ? "opacity-100" : "opacity-0"
                                            )}
                                          />
                                          {member.name}
                                        </CommandItem>
                                      ))}
                                    </CommandGroup>
                                  </Command>
                                </PopoverContent>
                              </Popover>
                            </div>
                            
                            {/* Date Picker */}
                            <div className="space-y-2">
                              <Label htmlFor="date" className="text-xs font-medium text-zinc-700 flex items-center gap-1.5">
                                <CalendarIcon size={12} className="text-zinc-400" />
                                When was this memory from? <span className="text-zinc-400 ml-1">(optional)</span>
                              </Label>
                              
                              <Popover open={openCalendar} onOpenChange={setOpenCalendar}>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className={cn(
                                      "w-full justify-start text-left font-normal h-9 text-xs",
                                      !metadata.date && "text-zinc-500"
                                    )}
                                  >
                                    {metadata.date ? format(metadata.date, "PPP") : "Select date"}
                                    {metadata.date && (
                                      <button 
                                        className="ml-auto text-zinc-400 hover:text-zinc-600"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setMetadata(prev => ({ ...prev, date: null }));
                                        }}
                                      >
                                        <X size={14} />
                                      </button>
                                    )}
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0 bg-white border border-zinc-200 shadow-lg rounded-md" align="start">
                                  <Calendar
                                    mode="single"
                                    selected={metadata.date || undefined}
                                    onSelect={(date) => {
                                      if (date) {
                                        setMetadata(prev => ({ ...prev, date }));
                                      }
                                      setOpenCalendar(false);
                                    }}
                                    initialFocus
                                    className="rounded-md border-none"
                                  />
                                </PopoverContent>
                              </Popover>
                            </div>
                            
                            {/* Location */}
                            <div className="space-y-2">
                              <Label htmlFor="location" className="text-xs font-medium text-zinc-700 flex items-center gap-1.5">
                                <MapPin size={12} className="text-zinc-400" />
                                Where was this memory from? <span className="text-zinc-400 ml-1">(recommended)</span>
                              </Label>
                              <Input
                                id="location"
                                placeholder="e.g. Home, Paris, Grandma's house"
                                className="h-9 text-xs"
                                value={metadata.location}
                                onChange={(e) => setMetadata(prev => ({ ...prev, location: e.target.value }))}
                              />
                            </div>
                            
                            {/* Description */}
                            <div className="space-y-2">
                              <Label htmlFor="description" className="text-xs font-medium text-zinc-700">
                                Description <span className="text-zinc-400 ml-1">(optional)</span>
                              </Label>
                              <Textarea
                                id="description"
                                placeholder="Add a description to this memory..."
                                className="w-full h-20 px-3 py-2 text-xs rounded-md border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#3B35C3]/20 focus:border-[#3B35C3]/30"
                                value={metadata.description}
                                onChange={(e) => setMetadata(prev => ({ ...prev, description: e.target.value }))}
                              />
                            </div>
                            
                            {/* Story Behind This */}
                            <div className="space-y-2">
                              <Label htmlFor="story" className="text-xs font-medium text-zinc-700 flex items-center gap-1.5">
                                <BookOpen size={12} className="text-zinc-400" />
                                Story behind this memory <span className="text-zinc-400 ml-1">(optional)</span>
                              </Label>
                              <Textarea
                                id="story"
                                placeholder="Share the story behind this memory for future generations..."
                                className="w-full h-32 px-3 py-2 text-xs rounded-md border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#3B35C3]/20 focus:border-[#3B35C3]/30"
                                value={metadata.story}
                                onChange={(e) => setMetadata(prev => ({ ...prev, story: e.target.value }))}
                              />
                              <p className="text-[10px] text-zinc-500 italic">
                                This is a special place to capture the full story and context behind this memory. 
                                Future generations will appreciate knowing the details that made this moment meaningful.
                              </p>
                            </div>
                          </div>
                        )}

                        {selectedFiles.length > 0 && (
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between">
                              <div className="text-sm font-medium text-zinc-800 flex items-center gap-1.5">
                                <div className="w-4 h-4 rounded-full bg-[#F0EFFF] flex items-center justify-center">
                                  <span className="text-[10px] font-medium text-[#3B35C3]">{selectedFiles.length}</span>
                                </div>
                                <span>Selected files</span>
                              </div>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-xs text-zinc-500 hover:text-zinc-800 h-7 px-2 hover:bg-zinc-100"
                                onClick={() => setSelectedFiles([])}
                              >
                                Clear all
                              </Button>
                            </div>
                            <ScrollArea className="h-[140px] w-full rounded-md border border-zinc-100 p-1.5">
                              <div className="space-y-1.5">
                                {selectedFiles.map((file, index) => {
                                  const fileType = file.type.startsWith("image/") 
                                    ? "image" 
                                    : file.type.startsWith("video/") 
                                    ? "video" 
                                    : "document";
                                  
                                  const typeColors = {
                                    image: { bg: "bg-blue-50", text: "text-blue-500", icon: <FileImage size={14} className="text-blue-500" /> },
                                    video: { bg: "bg-purple-50", text: "text-purple-500", icon: <FileVideo size={14} className="text-purple-500" /> },
                                    document: { bg: "bg-green-50", text: "text-green-500", icon: <FileText size={14} className="text-green-500" /> }
                                  };
                                  
                                  return (
                                    <div
                                      key={index}
                                      className="flex items-center justify-between p-2 rounded-md hover:bg-zinc-50 transition-colors duration-200 group"
                                    >
                                      <div className="flex items-center gap-2 overflow-hidden">
                                        <div className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${typeColors[fileType].bg}`}>
                                          {typeColors[fileType].icon}
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                          <span className="text-xs font-medium text-zinc-700 truncate max-w-[200px]">
                                            {file.name}
                                          </span>
                                          <span className="text-[10px] text-zinc-500">
                                            {(file.size / 1024 / 1024).toFixed(2)} MB
                                          </span>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        {uploadStatus[file.name] && (
                                          <div className="flex items-center">
                                            <span
                                              className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                                                uploadStatus[file.name] === "success"
                                                  ? "bg-green-50 text-green-600"
                                                  : uploadStatus[file.name] === "error"
                                                  ? "bg-red-50 text-red-600"
                                                  : "bg-blue-50 text-blue-600"
                                              }`}
                                            >
                                              {uploadStatus[file.name] === "success" 
                                                ? "Uploaded" 
                                                : uploadStatus[file.name] === "error"
                                                ? "Failed"
                                                : "Uploading..."}
                                            </span>
                                          </div>
                                        )}
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-5 w-5 p-0 rounded-full text-zinc-300 opacity-0 group-hover:opacity-100 hover:text-zinc-700 hover:bg-zinc-200"
                                          onClick={() =>
                                            setSelectedFiles((files) =>
                                              files.filter((_, i) => i !== index)
                                            )
                                          }
                                        >
                                          <Trash2 size={10} />
                                        </Button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </ScrollArea>
                          </div>
                        )}
                      </div>

                      <DialogFooter className="flex flex-col gap-4 px-6 py-5 border-t border-zinc-100 bg-white">
                        <div className="flex items-start gap-3 p-3 rounded-md bg-[#F9F9FF] border border-[#EEEEFF]">
                          <div className="mt-0.5 text-[#3B35C3]">
                            <GitBranch size={14} />
                          </div>
                          <p className="text-xs text-[#3B35C3] leading-relaxed">
                            Your memories will be permanently preserved on the blockchain, ensuring they remain intact for generations to come.
                          </p>
                        </div>
                        
                        {uploadProgress && (
                          <div className="w-full">
                            <div className="flex justify-between text-xs text-zinc-500 mb-1.5">
                              <span>Uploading to blockchain...</span>
                              <span className="font-medium">{uploadProgress.progress.toFixed(0)}%</span>
                            </div>
                            <div className="w-full bg-zinc-100 rounded-full h-1.5 overflow-hidden">
                              <div
                                className="bg-[#3B35C3] h-1.5 rounded-full transition-all duration-300"
                                style={{ width: `${uploadProgress.progress}%` }}
                              />
                            </div>
                          </div>
                        )}
                        
                        {uploadError && (
                          <div className="flex items-start gap-2 p-2 rounded bg-red-50 text-red-600">
                            <div className="shrink-0 mt-0.5">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12 9V14M12 17.5V18M6.6 20H17.4C18.8 20 19.5 20 19.9 19.6C20.3 19.3 20.5 18.7 20.4 17.3L19.6 6.3C19.5 5.1 19.5 4.5 19.1 4.1C18.7 3.7 18.1 3.7 16.9 3.7H7.1C5.9 3.7 5.3 3.7 4.9 4.1C4.5 4.5 4.5 5.1 4.4 6.3L3.6 17.3C3.5 18.7 3.7 19.3 4.1 19.6C4.5 20 5.2 20 6.6 20Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            </div>
                            <p className="text-xs">{uploadError}</p>
                          </div>
                        )}
                        
                        <div className="flex justify-end gap-3 mt-1">
                          <DialogTrigger asChild>
                            <Button variant="outline" className="rounded-md px-4 py-2 text-sm font-medium h-9 border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900">Cancel</Button>
                          </DialogTrigger>
                          <Button
                            className="bg-[#3B35C3] text-white hover:bg-[#322DAA] rounded-md px-4 py-2 text-sm font-medium h-9 transition-colors duration-200 shadow-sm hover:shadow"
                            onClick={handleUploadToArweave}
                            disabled={
                              isUploading || 
                              selectedFiles.length === 0 || 
                              !userDetails?.user?._id || 
                              !userDetails?.user?.workspaces?.[0]?._id
                            }
                          >
                            {isUploading ? (
                              <div className="flex items-center gap-2">
                                <div className="animate-spin h-3 w-3 border-2 border-white border-t-transparent rounded-full"></div>
                                <span>Uploading...</span>
                              </div>
                            ) : !userDetails?.user?._id ? (
                              "Please log in"
                            ) : !userDetails?.user?.workspaces?.[0]?._id ? (
                              "Join workspace"
                            ) : (
                              "Preserve Forever"
                            )}
                          </Button>
                        </div>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              )}
            </div>
          </div>
        </ResizablePanel>

        <ResizableHandle
          withHandle
          className="bg-zinc-100 border-l border-r border-zinc-200"
        />

        <ResizablePanel
          defaultSize={0} 
          minSize={0} 
          maxSize={0}
          className="md:min-w-[25%] md:max-w-[30%]"
        >
          <RightDashboard
            userName={userDetails?.user?.name?.split(" ")[0] || "User"}
            userAvatar={userDetails?.user?.profileImage || ""}
            userRole={userDetails?.user?.familyRole || "Member"}
            familyMemberCount={0}
            onInvite={() => {}}
            onSendMessage={() => {}}
          />
        </ResizablePanel>
      </ResizablePanelGroup>

      {/* Image Detail Dialog */}
      {selectedAsset && selectedAsset.contentType.startsWith('image') && (
        <ImageDetailDialog
          isOpen={!!selectedAsset}
          onClose={() => setSelectedAsset(null)}
          image={selectedAsset}
        />
      )}
    </div>
  );
}
