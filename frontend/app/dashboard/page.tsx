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
  Grid2X2,
  List,
  Clock,
  Star,
  Heart,
  Share2,
  ChevronRight,
  FolderIcon,
  Grid,
  MoreVertical,
  Search,
  Sparkles,
  Blocks,
  MapPin,
  BookOpen,
  X,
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Label } from "@/components/ui/label";
import { useState, useEffect, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { UserDetails } from "@/types/user";
import { RightDashboard } from "@/components/RightDashboard";
import { useSession } from "next-auth/react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { Calendar } from "@/components/ui/calendar";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ImageDetailDialog } from '@/components/ImageDetailDialog';
import Image from "next/image";
import { toast } from "@/components/ui/use-toast";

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
    onChain?: boolean;
  };
}

interface TransactionDetails {
  id: string;
  status: string;
  timestamp: string;
  size: number;
  type: string;
  onChain?: boolean;
}

interface WorkspaceDetails {
  _id: string;
  workspaceId: string;
  role?: string;
  joinedAt?: string;
}

interface FolderItem {
  id: string;
  name: string;
  icon: React.ReactNode;
  count: number;
  color: string;
  path: string;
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

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentFolder, setCurrentFolder] = useState<string>('recent');

  const [thumbnails, setThumbnails] = useState<{ [key: string]: string }>({});

  const [selectedAsset, setSelectedAsset] = useState<any>(null);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    // Fetch user's favorites when component mounts
    const fetchFavorites = async () => {
      if (!session?.user?.id) return;
      try {
        const response = await fetch(`/api/users/${session.user.id}/favorites`);
        const data = await response.json();
        if (data.success) {
          setFavorites(data.favorites || []); // Just use the favorites array directly
        }
      } catch (error) {
        console.error('Error fetching favorites:', error);
      }
    };

    fetchFavorites();
  }, [session?.user?.id]);

  // Add toggleFavorite function
  const toggleFavorite = async (mediaId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening the detail dialog
    if (!session?.user?.id) {
      toast({
        title: "Authentication required",
        description: "Please sign in to favorite media",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(`/api/users/${session.user.id}/favorites`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mediaId }),
      });

      const data = await response.json();
      if (data.success) {
        setFavorites(data.after || []); // Update favorites with the new array from the response
        toast({
          title: "Success",
          description: data.message,
          variant: "default",
        });
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      toast({
        title: "Error",
        description: "Failed to update favorite status",
        variant: "destructive",
      });
    }
  };

  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [assetsLoading, setAssetsLoading] = useState(false);
  const [assetsError, setAssetsError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ progress: number; fileName: string } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const setError = setUploadError;

  const fetchMemories = useCallback(async () => {
    if (!session?.user?.email) {
      setAssets([]);
      return;
    }

    setAssetsLoading(true);
    setAssetsError(null);

    try {
      const workspaceId = userDetails?.user?.workspaces?.[0]?.workspaceId;
      if (!workspaceId) {
        setAssets([]);
        setAssetsLoading(false);
        return;
      }
      const response = await fetch(`/api/memories?workspaceId=${encodeURIComponent(workspaceId)}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to load memories");
      }

      setAssets(data.assets || []);
    } catch (error) {
      console.error("Error fetching memories:", error);
      setAssetsError(error instanceof Error ? error.message : "Failed to load memories");
      setAssets([]);
    } finally {
      setAssetsLoading(false);
    }
  }, [session?.user?.email, userDetails?.user?.workspaces]);

  useEffect(() => {
    fetchMemories();
  }, [fetchMemories]);

  useEffect(() => {
    console.log("assets", assets);
  }, [assets, assetsLoading, assetsError]);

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
  const [personQuery, setPersonQuery] = useState("");

  const addPerson = (person: { id: string; name: string }) => {
    const name = person.name.trim();
    if (!name) return;
    setMetadata((prev) => {
      const alreadyAdded = prev.people.some(
        (entry) => entry.id === person.id || entry.name.toLowerCase() === name.toLowerCase()
      );
      if (alreadyAdded) return prev;
      return { ...prev, people: [...prev.people, { id: person.id, name }] };
    });
    setPersonQuery("");
    setOpenPeopleSelector(false);
  };

  const addTypedPerson = () => {
    const name = personQuery.trim();
    if (!name) return;
    addPerson({ id: `name-${name.toLowerCase()}`, name });
  };

  const peopleChoices = [
    ...(session?.user?.email
      ? [{
          id: `you-${session.user.email}`,
          name: session.user.name ? `You (${session.user.name})` : "You",
          email: session.user.email,
        }]
      : []),
    ...familyMembers.filter((member) => member.email !== session?.user?.email),
  ];
  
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

  useEffect(() => {
    const fetchFamilyMembers = async () => {
      try {
        if (!session?.user?.email) return;
        
        // First get current user's data
        const userResponse = await fetch(`/api/users/email/${session.user.email}`);
        const userData = await userResponse.json();
        
        if (!userData.success) {
          setFamilyMembers([]);
          return;
        }
        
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
    if (!session?.user?.email) {
      console.error("Session email is not available");
      setError("Please ensure you're logged in to upload files");
      return;
    }

    if (selectedFiles.length === 0) {
      setError("Select at least one file to upload");
      return;
    }

    setIsUploading(true);
    setError(null);

    for (const file of selectedFiles) {
      try {
        setUploadStatus((prev) => ({ ...prev, [file.name]: "uploading" }));
        setUploadProgress({ fileName: file.name, progress: 10 });

        const workspaceId = userDetails?.user?.workspaces?.[0]?.workspaceId;
        if (!workspaceId) {
          throw new Error("Create a family workspace before uploading a memory");
        }
        const formData = new FormData();
        formData.append("file", file);
        formData.append("workspaceId", workspaceId);
        formData.append("people", JSON.stringify(metadata.people));
        if (metadata.date) {
          formData.append("date", metadata.date.toISOString());
        }
        formData.append("location", metadata.location || "");
        formData.append("description", metadata.description || "");
        formData.append("story", metadata.story || "");

        setUploadProgress({ fileName: file.name, progress: 40 });

        const response = await fetch("/api/memories", {
          method: "POST",
          body: formData,
        });
        const data = await response.json();

        if (!response.ok || !data.success || !data.asset) {
          throw new Error(data.error || `Failed to upload ${file.name}`);
        }

        setUploadProgress({ fileName: file.name, progress: 100 });
        setUploadStatus((prev) => ({ ...prev, [file.name]: "success" }));
        setAssets((prev) => [data.asset, ...prev.filter((asset) => asset.id !== data.asset.id)]);
        setTransactions((prev) => ({
          ...prev,
          [file.name]: {
            id: data.asset.id,
            status: "success",
            timestamp: new Date().toISOString(),
            size: file.size,
            type: file.type,
            onChain: false,
          },
        }));
      } catch (err) {
        setUploadStatus((prev) => ({ ...prev, [file.name]: "error" }));
        const message = err instanceof Error ? err.message : `Error uploading ${file.name}`;
        setError(message);
        console.error(`Error uploading ${file.name}:`, err);
      }
    }

    setIsUploading(false);
    setUploadProgress(null);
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

  const folders: FolderItem[] = [
    {
      id: 'recent',
      name: 'Recent Uploads',
      icon: <Clock className="w-4 h-4" />,
      count: assets?.length || 0,
      color: 'text-blue-500',
      path: '/recent'
    },
    {
      id: 'favorites',
      name: 'Favorites',
      icon: <Star className="w-4 h-4" />,
      count: 0,
      color: 'text-yellow-500',
      path: '/favorites'
    },
    {
      id: 'family',
      name: 'Family Memories',
      icon: <Heart className="w-4 h-4" />,
      count: 0,
      color: 'text-red-500',
      path: '/family'
    },
    {
      id: 'shared',
      name: 'Shared with Me',
      icon: <Share2 className="w-4 h-4" />,
      count: 0,
      color: 'text-green-500',
      path: '/shared'
    }
  ];

  // Add this function to generate thumbnails
  const generateThumbnail = (url: string) => {
    const video = document.createElement('video');
    video.src = url;
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.currentTime = 1; // Seek to 1 second

    return new Promise<string>((resolve, reject) => {
      video.onloadeddata = () => {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
        const thumbnailUrl = canvas.toDataURL('image/jpeg');
        resolve(thumbnailUrl);
      };

      video.onerror = (e) => {
        console.error('Error generating thumbnail:', e);
        reject(e);
      };
    });
  };

  // Add useEffect to generate thumbnails for videos
  useEffect(() => {
    const generateThumbnails = async () => {
      const newThumbnails: { [key: string]: string } = {};
      
      for (const asset of assets || []) {
        if (asset.contentType === 'video' || asset.contentType?.startsWith('video/')) {
          try {
            const thumbnail = await generateThumbnail(asset.url);
            newThumbnails[asset.id] = thumbnail;
          } catch (error) {
            console.error('Error generating thumbnail for video:', asset.id, error);
          }
        }
      }
      
      setThumbnails(newThumbnails);
    };

    if (assets?.length) {
      generateThumbnails();
    }
  }, [assets]);

  const filteredAssets = assets.filter(asset => 
    !showFavoritesOnly || favorites.includes(asset.id)
  );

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
                                  className="w-full justify-between h-9 text-xs bg-white text-zinc-700 border-zinc-200 shadow-none hover:bg-zinc-50 hover:text-zinc-900"
                                >
                                  Select people in this memory
                                  <ChevronsUpDown size={14} className="ml-2 shrink-0 opacity-50" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 bg-white text-zinc-800 border-zinc-200 shadow-lg">
                                <Command className="bg-white text-zinc-800">
                                  <CommandInput
                                    placeholder="Type a name or choose You"
                                    className="h-9 text-xs bg-white text-zinc-800 border-zinc-200 shadow-none placeholder:text-zinc-400 focus-visible:ring-[#3B35C3]/25 focus-visible:ring-offset-0"
                                    value={personQuery}
                                    onValueChange={setPersonQuery}
                                    onKeyDown={(event) => {
                                      if (event.key === "Enter") {
                                        event.preventDefault();
                                        addTypedPerson();
                                      }
                                    }}
                                  />
                                  <CommandEmpty>
                                    <button
                                      type="button"
                                      className="w-full px-3 py-2 text-left text-xs text-[#3B35C3]"
                                      onClick={addTypedPerson}
                                    >
                                      Add "{personQuery.trim() || "this name"}"
                                    </button>
                                  </CommandEmpty>
                                  <CommandGroup className="max-h-[200px] overflow-auto">
                                    {personQuery.trim() && (
                                      <CommandItem
                                        value={`add-${personQuery}`}
                                        onSelect={addTypedPerson}
                                        className="text-xs cursor-pointer text-zinc-800 data-[selected=true]:bg-[#F0EFFF] data-[selected=true]:text-[#3B35C3]"
                                      >
                                        Add "{personQuery.trim()}"
                                      </CommandItem>
                                    )}
                                    {peopleChoices.map(member => (
                                      <CommandItem
                                        key={member.id}
                                        value={member.name}
                                        onSelect={() => addPerson({ id: member.id, name: member.name })}
                                        className="text-xs cursor-pointer text-zinc-800 data-[selected=true]:bg-[#F0EFFF] data-[selected=true]:text-[#3B35C3]"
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
                                    "w-full justify-start text-left font-normal h-9 text-xs bg-white border-zinc-200 shadow-none hover:bg-zinc-50 hover:text-zinc-900",
                                    metadata.date ? "text-zinc-800" : "text-zinc-500"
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
                              <PopoverContent className="w-auto p-0 bg-white text-zinc-800 border border-zinc-200 shadow-lg rounded-md" align="start">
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
                                  className="rounded-md border-none bg-white text-zinc-800"
                                  classNames={{
                                    caption_label: "text-sm font-medium text-zinc-800",
                                    head_cell: "text-zinc-500 rounded-md w-9 font-normal text-[0.8rem]",
                                    nav_button: "h-7 w-7 bg-white border border-zinc-200 text-zinc-700 p-0 opacity-100 hover:bg-zinc-50",
                                    day: "h-9 w-9 p-0 font-normal text-zinc-800 hover:bg-[#F0EFFF] aria-selected:opacity-100",
                                    day_selected: "bg-[#3B35C3] text-white hover:bg-[#322DAA] hover:text-white focus:bg-[#3B35C3] focus:text-white",
                                    day_today: "bg-[#F0EFFF] text-[#3B35C3]",
                                  }}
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
                              className="h-9 text-xs bg-white text-zinc-800 border-zinc-200 shadow-none placeholder:text-zinc-400 focus-visible:ring-[#3B35C3]/25 focus-visible:ring-offset-0"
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
                              className="w-full h-20 px-3 py-2 text-xs rounded-md bg-white text-zinc-800 border border-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#3B35C3]/20 focus:border-[#3B35C3]/30"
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
                              className="w-full h-32 px-3 py-2 text-xs rounded-md bg-white text-zinc-800 border border-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#3B35C3]/20 focus:border-[#3B35C3]/30"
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
                            !session?.user?.email
                          }
                        >
                          {isUploading ? (
                            <div className="flex items-center gap-2">
                              <div className="animate-spin h-3 w-3 border-2 border-white border-t-transparent rounded-full"></div>
                              <span>Uploading...</span>
                            </div>
                          ) : !session?.user?.email ? (
                            "Please log in"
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

            <div className="flex items-center gap-2 overflow-x-auto p-2  scrollbar-hide">
                  {/* Recent/Modified Filter */}
                  <Select defaultValue="recent">
                    <SelectTrigger className="w-[140px] h-9 text-xs text-black bg-white border-zinc-200 rounded-xl">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel className="text-xs">Time Range</SelectLabel>
                        <SelectItem value="recent" className="text-xs">Most Recent</SelectItem>
                        <SelectItem value="oldest" className="text-xs">Oldest First</SelectItem>
                        <SelectItem value="modified" className="text-xs">Last Modified</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>

                  {/* Smart Filters */}
                  <div className="flex gap-2 text-black">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 px-4 text-xs bg-white border-zinc-200 rounded-xl hover:bg-[#F9F9FF] hover:border-[#3B35C3]/30 hover:text-[#3B35C3] transition-all duration-200"
                    >
                      <Clock className="mr-2 h-3 w-3" />
                      Last 7 Days
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 px-4 text-xs bg-white border-zinc-200 rounded-xl hover:bg-[#F9F9FF] hover:border-[#3B35C3]/30 hover:text-[#3B35C3] transition-all duration-200"
                    >
                      <Star className="mr-2 h-3 w-3" />
                      Favorites
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 px-4 text-xs bg-white border-zinc-200 rounded-xl hover:bg-[#F9F9FF] hover:border-[#3B35C3]/30 hover:text-[#3B35C3] transition-all duration-200"
                    >
                      <Blocks className="mr-2 h-3 w-3" />
                      On-Chain
                    </Button>
                  </div>

                  {/* Smart Search with AI */}
                  <div className="relative flex-1 max-w-md ml-auto">
                    <Input
                      placeholder="Search memories with AI..."
                      className="h-9 text-xs text-black pl-9 pr-4 bg-white border-zinc-200 rounded-xl focus:ring-2 focus:ring-[#3B35C3]/20 focus:border-[#3B35C3]/30"
                    />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-5 w-5 p-0 hover:bg-[#F9F9FF] text-zinc-400 hover:text-[#3B35C3]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>



              {/* Header Controls Section */}
              <div className="flex flex-col gap-4 mb-6">
                {/* View Mode Toggle */}
                <div className="flex justify-end">
                  <div className="bg-zinc-100 rounded-lg p-1 flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`h-8 w-8 p-0 ${viewMode === 'grid' ? 'bg-white shadow-sm' : ''}`}
                      onClick={() => setViewMode('grid')}
                    >
                      <Grid2X2 className="h-4 w-4 text-zinc-600" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`h-8 w-8 p-0 ${viewMode === 'list' ? 'bg-white shadow-sm' : ''}`}
                      onClick={() => setViewMode('list')}
                    >
                      <List className="h-4 w-4 text-zinc-600" />
                    </Button>
                  </div>
                </div>

                {/* Sort & Filter Controls */}
                
              </div>

              {assetsLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-spin h-6 w-6 border-2 border-[#3B35C3] border-t-transparent rounded-full"></div>
                </div>
              ) : assets && assets.length > 0 ? (
                <div className={viewMode === 'grid' ? 
                  "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" :
                  "space-y-2"
                }>
                  {filteredAssets.map((asset) => (
                    viewMode === 'grid' ? (
                      <div
                        key={asset.id}
                        onClick={() => setSelectedAsset(asset)}
                        className="relative group cursor-pointer rounded-lg overflow-hidden"
                      >
                        <div className="relative aspect-square">
                          {(asset.contentType === 'video' || asset.contentType?.startsWith('video/')) ? (
                            <>
                              {thumbnails[asset.id] ? (
                                <>
                                  <Image
                                    src={thumbnails[asset.id]}
                                    alt={asset.filename}
                                    fill
                                    className="object-cover"
                                  />
                                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <FileVideo className="w-8 h-8 text-white" />
                                  </div>
                                </>
                              ) : (
                                <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-300"></div>
                                </div>
                              )}
                            </>
                          ) : (
                            <>
                              <Image
                                src={asset.url}
                                alt={asset.filename}
                                fill
                                className="object-cover"
                              />
                              <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </>
                          )}

                          {/* Favorite button */}
                          <button
                            onClick={(e) => toggleFavorite(asset.id, e)}
                            className={`absolute top-2 right-2 z-10 p-2 rounded-full bg-white/90 backdrop-blur-sm transition-all duration-200 hover:bg-white/80 ${
                              favorites.includes(asset.id) ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            <Heart 
                              className={`h-4 w-4 ${
                                favorites.includes(asset.id) ? 'fill-red-500 text-red-500' : 'text-gray-700'
                              }`} 
                            />
                          </button>

                          {/* Filename overlay on hover */}
                          <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                            <p className="text-sm text-white truncate">{asset.filename}</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      // List view item
                      <div
                        key={asset.id}
                        className="flex items-center gap-3 p-3 hover:bg-zinc-50 rounded-lg cursor-pointer border border-transparent hover:border-zinc-200 transition-all duration-200"
                        onClick={() => setSelectedAsset(asset)}
                      >
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-zinc-100 flex-shrink-0">
                          {asset.contentType.startsWith('image') ? (
                            <Image
                              src={asset.url}
                              alt={asset.filename}
                              width={48}
                              height={48}
                              className="object-cover w-full h-full"
                            />
                          ) : asset.contentType.startsWith('video/') ? (
                            <div className="w-full h-full flex items-center justify-center bg-purple-50">
                              <FileVideo className="w-6 h-6 text-purple-500" />
                            </div>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-green-50">
                              <FileText className="w-6 h-6 text-green-500" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-medium text-zinc-800 truncate">{asset.filename}</h3>
                          <div className="flex items-center gap-3 mt-1">
                            {asset.metadata?.date && (
                              <div className="flex items-center gap-1 text-xs text-zinc-500">
                                <CalendarIcon className="w-3 h-3" />
                                <span>{new Date(asset.metadata.date).toLocaleDateString()}</span>
                              </div>
                            )}
                            {asset.metadata?.location && (
                              <div className="flex items-center gap-1 text-xs text-zinc-500">
                                <MapPin className="w-3 h-3" />
                                <span>{asset.metadata.location}</span>
                              </div>
                            )}
                            {asset.metadata?.people && asset.metadata.people.length > 0 && (
                              <div className="flex items-center gap-1 text-xs text-zinc-500">
                                <Users className="w-3 h-3" />
                                <span>{asset.metadata.people.length} people</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(asset.id, e);
                          }}
                          className={`p-2 rounded-full hover:bg-zinc-100 transition-colors duration-200`}
                        >
                          <Heart 
                            className={`h-4 w-4 ${
                              favorites.includes(asset.id) ? 'fill-red-500 text-red-500' : 'text-zinc-400'
                            }`} 
                          />
                        </button>
                      </div>
                    )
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
                                    className="w-full justify-between h-9 text-xs bg-white text-zinc-700 border-zinc-200 shadow-none hover:bg-zinc-50 hover:text-zinc-900"
                                  >
                                    Select people in this memory
                                    <ChevronsUpDown size={14} className="ml-2 shrink-0 opacity-50" />
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 bg-white text-zinc-800 border-zinc-200 shadow-lg">
                                  <Command className="bg-white text-zinc-800">
                                    <CommandInput
                                      placeholder="Type a name or choose You"
                                      className="h-9 text-xs bg-white text-zinc-800 border-zinc-200 shadow-none placeholder:text-zinc-400 focus-visible:ring-[#3B35C3]/25 focus-visible:ring-offset-0"
                                      value={personQuery}
                                      onValueChange={setPersonQuery}
                                      onKeyDown={(event) => {
                                        if (event.key === "Enter") {
                                          event.preventDefault();
                                          addTypedPerson();
                                        }
                                      }}
                                    />
                                    <CommandEmpty>
                                      <button
                                        type="button"
                                        className="w-full px-3 py-2 text-left text-xs text-[#3B35C3]"
                                        onClick={addTypedPerson}
                                      >
                                        Add "{personQuery.trim() || "this name"}"
                                      </button>
                                    </CommandEmpty>
                                    <CommandGroup className="max-h-[200px] overflow-auto">
                                      {personQuery.trim() && (
                                        <CommandItem
                                          value={`add-${personQuery}`}
                                          onSelect={addTypedPerson}
                                          className="text-xs cursor-pointer text-zinc-800 data-[selected=true]:bg-[#F0EFFF] data-[selected=true]:text-[#3B35C3]"
                                        >
                                          Add "{personQuery.trim()}"
                                        </CommandItem>
                                      )}
                                      {peopleChoices.map(member => (
                                        <CommandItem
                                          key={member.id}
                                          value={member.name}
                                          onSelect={() => addPerson({ id: member.id, name: member.name })}
                                          className="text-xs cursor-pointer text-zinc-800 data-[selected=true]:bg-[#F0EFFF] data-[selected=true]:text-[#3B35C3]"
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
                                      "w-full justify-start text-left font-normal h-9 text-xs bg-white border-zinc-200 shadow-none hover:bg-zinc-50 hover:text-zinc-900",
                                      metadata.date ? "text-zinc-800" : "text-zinc-500"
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
                                <PopoverContent className="w-auto p-0 bg-white text-zinc-800 border border-zinc-200 shadow-lg rounded-md" align="start">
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
                                    className="rounded-md border-none bg-white text-zinc-800"
                                    classNames={{
                                      caption_label: "text-sm font-medium text-zinc-800",
                                      head_cell: "text-zinc-500 rounded-md w-9 font-normal text-[0.8rem]",
                                      nav_button: "h-7 w-7 bg-white border border-zinc-200 text-zinc-700 p-0 opacity-100 hover:bg-zinc-50",
                                      day: "h-9 w-9 p-0 font-normal text-zinc-800 hover:bg-[#F0EFFF] aria-selected:opacity-100",
                                      day_selected: "bg-[#3B35C3] text-white hover:bg-[#322DAA] hover:text-white focus:bg-[#3B35C3] focus:text-white",
                                      day_today: "bg-[#F0EFFF] text-[#3B35C3]",
                                    }}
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
                                className="h-9 text-xs bg-white text-zinc-800 border-zinc-200 shadow-none placeholder:text-zinc-400 focus-visible:ring-[#3B35C3]/25 focus-visible:ring-offset-0"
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
                                className="w-full h-20 px-3 py-2 text-xs rounded-md bg-white text-zinc-800 border border-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#3B35C3]/20 focus:border-[#3B35C3]/30"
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
                                className="w-full h-32 px-3 py-2 text-xs rounded-md bg-white text-zinc-800 border border-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#3B35C3]/20 focus:border-[#3B35C3]/30"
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
                              !session?.user?.email
                            }
                          >
                            {isUploading ? (
                              <div className="flex items-center gap-2">
                                <div className="animate-spin h-3 w-3 border-2 border-white border-t-transparent rounded-full"></div>
                                <span>Uploading...</span>
                              </div>
                            ) : !session?.user?.email ? (
                              "Please log in"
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

      {/* Media Detail Dialog */}
      {selectedAsset && (selectedAsset.contentType.startsWith('image') || selectedAsset.contentType.startsWith('video')) && (
        <ImageDetailDialog
          isOpen={!!selectedAsset}
          onClose={() => setSelectedAsset(null)}
          image={selectedAsset}
        />
      )}
    </div>
  );
}
