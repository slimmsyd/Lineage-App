"use client";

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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Home,
  Share2,
  Clock,
  Star,
  Trash2,
  Settings,
  Plus,
  Search,
  FileText,
  Users,
  Calendar,
  ChevronDown,
  Folder,
  GitBranch,
  Crown,
  FileImage,
  FileVideo,
  Upload,
  Camera,
  Check,
  RefreshCw,
  ArrowRight,
  X,
  Wallet,
  LogOut,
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
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { useArweaveUpload } from "@/hooks/useArweaveUpload";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "@/components/ui/command";
import { RightDashboard } from "@/components/RightDashboard";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { useRouter, usePathname } from "next/navigation";
import { useUserImages } from "@/hooks/useUserImages";
import Image from "next/image";
import { resourceUsage } from "process";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Calendar as DatePicker } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { UserDetails, Milestone } from "@/types/user";

import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { useWeb3Modal } from '@web3modal/wagmi/react'
import { useAccount, useDisconnect, useChainId } from 'wagmi'
import { polygonZkEvmTestnet, polygonAmoy, ethereumMainnet, polygonMainnet } from "@/lib/networks"

interface TransactionDetails {
  id: string;
  status: string;
  timestamp: string;
  size: number;
  type: string;
}

interface NewMilestone {
  date: Date | null;
  title: string;
  description: string;
}

const generateUniqueId = () => {
  return "id_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
};



export default function Dashboard() {
  const { data: session, status } = useSession();
  const { open } = useWeb3Modal()
  const { address, isConnected } = useAccount()
  const { disconnect } = useDisconnect()
  const chainId = useChainId()

  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadStatus, setUploadStatus] = useState<{ [key: string]: string }>(
    {}
  );
  const [transactions, setTransactions] = useState<{
    [key: string]: TransactionDetails;
  }>({});
  const [selectedRole, setSelectedRole] = useState<string>("historian");
  const [customRole, setCustomRole] = useState<string>("");
  const [searchValue, setSearchValue] = useState<string>("");
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isImageUploading, setIsImageUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageLoadingStates, setImageLoadingStates] = useState<
    Record<string, boolean>
  >({});

  const [newMilestone, setNewMilestone] = useState<NewMilestone>({
    date: null,
    title: "",
    description: "",
  });
  const [isAddingMilestone, setIsAddingMilestone] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<string | null>(null);
  const [editedMilestone, setEditedMilestone] = useState<Milestone | null>(
    null
  );
  const [newInterest, setNewInterest] = useState("");

  const router = useRouter();
  const pathname = usePathname();
  const currentMember = pathname.split("/").pop() || "me";

  const {
    images,
    isLoading: imagesLoading,
    error: imagesError,
    refreshImages,
    deleteImage,
    canUploadMore,
  } = useUserImages(userDetails?.user?.id || "");

 

  // Add this useEffect to handle initial wallet state
  useEffect(() => {
    // If we have a connected wallet but it's on the wrong chain,
    // we can handle that here
    if (isConnected && chainId !== polygonZkEvmTestnet.id && chainId !== polygonAmoy.id) {
      console.log("Connected to unsupported network");
      // Optionally show a warning or handle network switch
    }
  }, [isConnected, chainId]);

  const handleNodeClick = (nodeId: string) => {
    router.push(`//familyTree/${nodeId}`);
  };

  const handleNavigation = (page: string) => {
    router.push(`/${page}`);
  };

  const handleRoleSelect = (value: string) => {
    setSelectedRole(value);
    setCustomRole("");
    setSearchValue("");
    handleInputChange("familyRole", value);
  };

  const handleCustomRoleSubmit = (value: string) => {
    if (value.trim()) {
      const trimmedValue = value.trim();
      setCustomRole(trimmedValue);
      setSelectedRole("");
      setSearchValue("");
      handleInputChange("familyRole", trimmedValue);
    }
  };

  const currentRole = customRole || selectedRole;

  const { uploadFile, uploadProgress, isUploading, error } = useArweaveUpload({
    userId: "user123",
    familyId: "family456",
  });

  const handleUploadToArweave = async () => {
    for (const file of selectedFiles) {
      try {
        setUploadStatus((prev) => ({ ...prev, [file.name]: "uploading" }));
        const result = await uploadFile(file);

        if (result.status === "success") {
          setUploadStatus((prev) => ({ ...prev, [file.name]: "success" }));

          // Store transaction details
          setTransactions((prev) => ({
            ...prev,
            [file.name]: {
              id: result.transactionId,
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

  const fetchUserDetails = async () => {
    setIsLoading(true);
    try {
      const email = session?.user?.email;
      console.log("Logging the email in the fetchUserDetails function:", email);
      if (!email) {
        console.log("No email found in session");
        return;
      }

      // Fetch user details from MongoDB
      const response = await fetch(
        `/api/users/email/${encodeURIComponent(email)}`
      );
      const data = await response.json();

      console.log("User details from MongoDB:", data);

      if (data.success) {
        // Fetch workspace data for the user
      

        // If we have a user, fetch their Arweave milestones
        if (data.user.id) {
          try {
            const arweaveResponse = await fetch(
              `/api/arweave/fetch?userId=${data.user.id}&type=milestone`
            );
            const arweaveData = await arweaveResponse.json();
            
            // console.log("=== Arweave Milestones Data ===");
            // console.log("Success:", arweaveData.success);
            // console.log("Number of milestones:", arweaveData.data?.length || 0);
            // console.log("Milestones:", arweaveData.data);
            // if (arweaveData?.data) {
            //   arweaveData.data.forEach((milestone: any, index: number) => {
            //     console.log(`Milestone ${index + 1} Content:`, milestone.content);
            //   });
            // }

            // Compare MongoDB and Arweave milestones
            const mongoMilestones = data.user.milestones || [];
            // console.log("\n=== Milestone Comparison ===");
            // console.log("MongoDB milestones:", mongoMilestones.length);
            // console.log("Arweave milestones:", arweaveData.data?.length || 0);

            // Check which MongoDB milestones have matching Arweave transactions
            mongoMilestones.forEach((dbMilestone: any) => {
              const arweaveMilestone = arweaveData.data?.find(
                (am: any) => am.transactionId === dbMilestone.arweave_tx_id
              );
              // console.log(`\nMilestone: ${dbMilestone.title}`);
              // console.log("MongoDB ID:", dbMilestone._id);
              // console.log("Arweave TX ID:", dbMilestone.arweave_tx_id);
              // console.log("Found in Arweave:", !!arweaveMilestone);
              if (arweaveMilestone) {
                console.log("Arweave data:", arweaveMilestone.data);
              }
            });
          } catch (arweaveError) {
            console.error("Error fetching Arweave data:", arweaveError);
          }
        }

        setUserDetails(data);
      } else {
        console.error("Failed to fetch user:", data.error);
        setUserDetails({
          exists: false,
          user: {
            id: "",
            email: email as string,
            name: "User",
            milestones: [],
            primaryWallet: "",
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
    console.log("Fetching user details");
      fetchUserDetails();
  }, []); // Add status to dependency array

  useEffect(() => {
    console.log("User details updated:", userDetails);
  }, [userDetails]);

  const handleInputChange = (field: string, value: string) => {
    console.log("Handling input change:", field, value);
    setFormData((prev: Record<string, string>) => ({
      ...prev,
      [field]: value,
    }));
    console.log("Form data updated:", formData);

    setHasChanges(true);
  };

  const handleCancel = () => {
    setIsEditMode(false);
    setHasChanges(false);
    setFormData({});
    // Reset all form fields to original values
    fetchUserDetails();
  };

  const handleSave = async () => {
    if (!userDetails) return;

    console.log("Saving user details:", formData);

    try {
      const response = await fetch(`/api/users/${userDetails.user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          isAddingMilestone: isAddingMilestone,
        }),
      });

      const data = await response.json();


      if (data.success) {
        setIsEditMode(false);
        setHasChanges(false);
        setFormData({});
        setIsAddingMilestone(false);  // Reset this after successful save
        // Refresh user details
        fetchUserDetails();
      } else {
        console.error("Failed to update profile:", data.error);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file || !userDetails) return;

    if (!canUploadMore) {
      alert(
        "You can only upload a maximum of 6 images. Please delete some images first."
      );
      return;
    }

    try {
      setIsImageUploading(true);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("userId", userDetails.user.id);
      formData.append("type", "profile");

      // Upload to GridFS
      const response = await fetch("/api/images/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        const gridFsUrl = `/api/images/${data.fileId}`;

        // Update user's profile in database with all existing fields plus new image URL
        const updateResponse = await fetch(
          `/api/users/${userDetails.user.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              ...userDetails.user, // Keep all existing user details
              profileImage: gridFsUrl, // Update with new GridFS URL
              profileImageId: data.fileId,
            }),
          }
        );

        if (!updateResponse.ok) {
          throw new Error("Failed to update profile image");
        }

        // Fetch fresh user details to ensure we have the latest data
        await fetchUserDetails();

        // Set as selected image in the grid
        setSelectedImage(data.fileId);

        // Refresh the images list
        refreshImages();
      } else {
        console.error("Failed to upload image:", data.error);
      }
    } catch (error) {
      console.error("Error uploading image:", error);
    } finally {
      setIsImageUploading(false);
    }
  };

  const handleAddMilestone = () => {
    if (!newMilestone.date || !newMilestone.title || !userDetails) return;

    const updatedMilestones = [
      ...(userDetails.user.milestones || []),
      {
        ...newMilestone,
        _id: generateUniqueId(),
        date: format(newMilestone.date, "yyyy/MM/dd"),
      },
    ];

    setFormData((prev) => ({
      ...prev,
      milestones: updatedMilestones,
    }));

    setUserDetails({
      ...userDetails,
      user: {
        ...userDetails.user,
        milestones: updatedMilestones,
      },
    });

    setNewMilestone({ date: null, title: "", description: "" });
    setIsAddingMilestone(true);  // Keep this true until save completes
    setHasChanges(true);
  };

  const handleUpdateMilestone = (
    milestoneId: string,
    updatedData: Partial<Omit<Milestone, "_id">>
  ) => {
    if (!userDetails) return;

    const updatedMilestones = (userDetails.user.milestones || []).map(
      (milestone) =>
        milestone._id === milestoneId
          ? { ...milestone, ...updatedData }
          : milestone
    );

    setFormData((prev) => ({
      ...prev,
      milestones: updatedMilestones,
    }));

    setUserDetails({
      ...userDetails,
      user: {
        ...userDetails.user,
        milestones: updatedMilestones,
      },
    });

    setEditingMilestone(null);
    setHasChanges(true);
  };

  const handleDeleteMilestone = (milestoneId: string) => {
    if (!userDetails) return;

    const updatedMilestones = (userDetails.user.milestones || []).filter(
      (milestone) => milestone._id !== milestoneId
    );

    setFormData((prev) => ({
      ...prev,
      milestones: updatedMilestones,
    }));

    setUserDetails({
      ...userDetails,
      user: {
        ...userDetails.user,
        milestones: updatedMilestones,
      },
    });

    setHasChanges(true);
  };

  const handleMilestoneEdit = (field: keyof Milestone, value: string) => {
    if (editedMilestone) {
      setEditedMilestone({
        ...editedMilestone,
        [field]: value,
      });
    }
  };

  const handleAddInterest = () => {
    if (!newInterest.trim() || !userDetails) return;

    const updatedInterests = [
      ...(userDetails.user.interests || []),
      newInterest.trim(),
    ];

    setFormData((prev) => ({
      ...prev,
      interests: updatedInterests,
    }));

    setUserDetails({
      ...userDetails,
      user: {
        ...userDetails.user,
        interests: updatedInterests,
      },
    });

    setNewInterest("");
    setHasChanges(true);
  };

  const handleDeleteInterest = (interestToDelete: string) => {
    if (!userDetails) return;

    const updatedInterests = (userDetails.user.interests || []).filter(
      (interest) => interest !== interestToDelete
    );

    setFormData((prev) => ({
      ...prev,
      interests: updatedInterests,
    }));

    setUserDetails({
      ...userDetails,
      user: {
        ...userDetails.user,
        interests: updatedInterests,
      },
    });

    setHasChanges(true);
  };

  const handleUpdatePrimaryWallet = async () => {
    if (!userDetails || !address) return;

    try {
      const response = await fetch(`/api/users/${userDetails.user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          primaryWallet: address,
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Update local state
        setUserDetails({
          ...userDetails,
          user: {
            ...userDetails.user,
            primaryWallet: address,
          },
        });
        
        // Show success message (you might want to add a toast notification here)
        console.log("Primary wallet updated successfully");
      } else {
        console.error("Failed to update primary wallet:", data.error);
      }
    } catch (error) {
      console.error("Error updating primary wallet:", error);
    }
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      {/* Left Sidebar */}
      <DashboardSidebar
        activePage="settings"
        onNavigate={handleNavigation}
        userName={userDetails?.user?.name?.split(" ")[0] || "User"}
        userAvatar={userDetails?.user?.profileImage || "/dashboard/avatar.jpeg"}
        rewardPoints={10}
      />
      {/* Main Content and Right Sidebar */}
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel 
          defaultSize={100} 
          minSize={100}
          className="w-full md:w-auto md:defaultSize-80 md:minSize-30"
        >
          <div className="flex-1 flex flex-col bg-white h-screen pb-10">
            <div className="p-4 md:p-6 border-b border-[#DDDDDD] bg-white">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h1 className="text-xl md:text-2xl font-semibold text-zinc-800">
                    Account Settings
                  </h1>
                  <p className="text-sm text-zinc-500">
                    Manage your personal information and preferences
                  </p>
                  {/* Add Wallet Connection Status */}
                  {isConnected && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                      <p className="text-sm font-medium text-green-600">
                        Connected: {address?.slice(0, 6)}...{address?.slice(-4)}
                      </p>
                    </div>
                  )}
                </div>

                {/* Desktop Actions */}
                <div className="hidden md:flex flex-row gap-4">
                  {!isEditMode ? (
                    <>
                      <Button
                        onClick={() => setIsEditMode(true)}
                        className="bg-[#3B35C3] text-white hover:bg-[#3B35C3]/90"
                      >
                        Edit Profile
                      </Button>
                      {isConnected ? (
                        <Button 
                          onClick={() => disconnect()}
                          className="text-sm font-medium transition-all duration-500 flex items-center justify-center gap-2 px-6 py-0.5 rounded-full relative overflow-hidden group transform hover:scale-[1.02]"
                          style={{
                            border: '0.5px solid black',
                            background: 'transparent',
                          }}
                        >
                          <span className="!text-[12px] relative z-10 text-black font-medium truncate">
                            {`${address?.slice(0, 6)}...${address?.slice(-4)}`}
                          </span>
                          <X className="h-4 w-4 relative z-10 text-black" />
                        </Button>
                      ) : (
                        <Button 
                          onClick={() => open()}
                          className="text-sm font-medium transition-all duration-500 flex items-center justify-center gap-2 px-6 py-0.5 rounded-full relative overflow-hidden group transform hover:scale-[1.02]"
                          style={{
                            border: '0.5px solid black',
                            background: 'transparent',
                          }}
                        >
                          <span className="!text-[12px] relative z-10 text-black font-medium">
                            Connect
                          </span>
                          <ArrowRight className="h-4 w-4 relative z-10 text-black" />
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        onClick={() => signOut({ callbackUrl: "/" })}
                        className="text-red-600 hover:text-red-700 bg-transparent hover:bg-red-50"
                      >
                        Log Out
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        onClick={handleCancel}
                        className="border-none text-[#3B35C3] bg-transparent"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleSave}
                        disabled={!hasChanges}
                        className={`${
                          hasChanges
                            ? "bg-[#3B35C3] hover:bg-[#3B35C3]/90"
                            : "bg-gray-300 cursor-not-allowed"
                        } text-white transition-colors duration-200`}
                      >
                        Save Changes
                      </Button>
                    </>
                  )}
                </div>

                {/* Mobile Floating Action Button */}
                <div className="fixed bottom-6 right-6 md:hidden z-50">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="icon"
                        className="h-14 w-14 rounded-full bg-[#3B35C3] text-white shadow-lg hover:bg-[#3B35C3]/90 transition-all duration-200"
                      >
                        <Plus className="h-6 w-6" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="w-56 mt-2 bg-white rounded-xl border border-zinc-200 shadow-xl"
                    >
                      {!isEditMode ? (
                        <>
                          <DropdownMenuItem
                            onClick={() => setIsEditMode(true)}
                            className="flex items-center gap-2 p-3 cursor-pointer hover:bg-[#F0EFFF] text-zinc-800 hover:text-[#3B35C3] rounded-lg transition-colors duration-200"
                          >
                            <Settings className="h-4 w-4" />
                            <span>Edit Profile</span>
                          </DropdownMenuItem>
                          {isConnected ? (
                            <DropdownMenuItem
                              onClick={() => disconnect()}
                              className="flex items-center gap-2 p-3 cursor-pointer hover:bg-[#F0EFFF] text-zinc-800 hover:text-[#3B35C3] rounded-lg transition-colors duration-200"
                            >
                              <X className="h-4 w-4" />
                              <span>Disconnect Wallet</span>
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem
                              onClick={() => open()}
                              className="flex items-center gap-2 p-3 cursor-pointer hover:bg-[#F0EFFF] text-zinc-800 hover:text-[#3B35C3] rounded-lg transition-colors duration-200"
                            >
                              <Wallet className="h-4 w-4" />
                              <span>Connect Wallet</span>
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onClick={() => signOut({ callbackUrl: "/" })}
                            className="flex items-center gap-2 p-3 cursor-pointer hover:bg-red-50 text-red-600 hover:text-red-700 rounded-lg transition-colors duration-200"
                          >
                            <LogOut className="h-4 w-4" />
                            <span>Log Out</span>
                          </DropdownMenuItem>
                        </>
                      ) : (
                        <>
                          <DropdownMenuItem
                            onClick={handleCancel}
                            className="flex items-center gap-2 p-3 cursor-pointer hover:bg-[#F0EFFF] text-zinc-800 hover:text-[#3B35C3] rounded-lg transition-colors duration-200"
                          >
                            <X className="h-4 w-4" />
                            <span>Cancel</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={handleSave}
                            disabled={!hasChanges}
                            className={`flex items-center gap-2 p-3 cursor-pointer rounded-lg transition-colors duration-200 ${
                              hasChanges
                                ? "hover:bg-[#F0EFFF] text-[#3B35C3]"
                                : "opacity-50 cursor-not-allowed text-zinc-400"
                            }`}
                          >
                            <Check className="h-4 w-4" />
                            <span>Save Changes</span>
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>

            <div
              className="flex-1 p-4 md:p-6 bg-[#F0EFFF]/[0.1] text-black overflow-y-auto"
              style={{
                msOverflowStyle: "none",
                scrollbarWidth: "none",
                WebkitOverflowScrolling: "touch",
              }}
            >
              <div className="max-w-3xl mx-auto space-y-4 md:space-y-6">
                {/* General Section */}
                <div className="space-y-3">
                  <h2 className="text-lg font-medium text-zinc-800">General</h2>
                  <Card className="p-6 border border-[#DDDDDD] border-[0.5px] bg-white shadow-none rounded-xl">
                    <div className="flex items-start gap-4 mb-6">
                      <Dialog>
                        <DialogTrigger asChild>
                          <div className="relative group cursor-pointer">
                            <Avatar className="h-20 w-20 border-2 border-[#F0EFFF]">
                              {userDetails?.user?.profileImage ? (
                                <Image
                                  src={userDetails.user.profileImage}
                                  alt={userDetails.user.name || "Profile"}
                                  className="h-full w-full object-cover"
                                  width={80}
                                  height={80}
                                  priority
                                  unoptimized
                                />
                              ) : (
                                <AvatarFallback className="bg-[#F0EFFF] text-[#3B35C3]">
                                  {userDetails?.user?.name
                                    ?.split(" ")
                                    .map((n: string) => n[0])
                                    .join("") || "SS"}
                                </AvatarFallback>
                              )}
                            </Avatar>
                            <div className="absolute inset-0 bg-black bg-opacity-40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <Camera className="w-6 h-6 text-white" />
                            </div>
                          </div>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px]">
                          <DialogHeader>
                            <DialogTitle>Profile Images</DialogTitle>
                            <DialogDescription>
                              Choose a profile image or upload a new one
                            </DialogDescription>
                          </DialogHeader>
                          <div className="grid grid-cols-3 gap-4 py-4">
                            {imagesLoading ? (
                              Array(3)
                                .fill(0)
                                .map((_, i) => (
                                  <div
                                    key={i}
                                    className="aspect-square rounded-lg bg-gray-100 animate-pulse"
                                  />
                                ))
                            ) : imagesError ? (
                              <div className="col-span-3 text-red-500 text-sm">
                                {imagesError}
                              </div>
                            ) : images.length === 0 ? (
                              <div className="col-span-3 text-center py-8 text-gray-500">
                                No images uploaded yet
                              </div>
                            ) : (
                              images.map((image) => (
                                <button
                                  key={image.id}
                                  className={`relative aspect-square rounded-lg overflow-hidden hover:ring-2 hover:ring-[#3B35C3] focus:outline-none focus:ring-2 focus:ring-[#3B35C3] ${
                                    imageLoadingStates[image.id]
                                      ? "animate-pulse bg-gray-100"
                                      : ""
                                  } ${
                                    selectedImage === image.id
                                      ? "ring-2 ring-[#3B35C3]"
                                      : ""
                                  }`}
                                  onClick={async () => {
                                    if (imageLoadingStates[image.id]) return;
                                    setSelectedImage(image.id);

                                    try {
                                      // Update formData with the new image information
                                      setFormData((prev) => ({
                                        ...prev,
                                        profileImage: image.url,
                                        profileImageId: image.id,
                                      }));
                                      setHasChanges(true); // Indicate that changes have been made

                                      // Update local state immediately for UI feedback
                                      setUserDetails((prev: any) => ({
                                        ...prev,
                                        user: {
                                          ...prev.user,
                                          profileImage: image.url,
                                          profileImageId: image.id,
                                        },
                                      }));
                                    } catch (error) {
                                      console.error(
                                        "Error updating profile image:",
                                        error
                                      );
                                      setSelectedImage(null);
                                    }
                                  }}
                                  disabled={imageLoadingStates[image.id]}
                                >
                                  <div className="relative w-full h-full group">
                                    <Image
                                      src={image.url}
                                      alt={image.filename}
                                      className="w-full h-full object-cover"
                                      width={150}
                                      height={150}
                                      onLoad={() => {
                                        setImageLoadingStates((prev) => ({
                                          ...prev,
                                          [image.id]: false,
                                        }));
                                      }}
                                      priority={selectedImage === image.id}
                                      unoptimized
                                    />
                                    {isEditMode && (
                                      <button
                                        className="absolute top-2 right-2 p-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={async (e) => {
                                          e.stopPropagation(); // Prevent image selection
                                          if (
                                            confirm(
                                              "Are you sure you want to delete this image?"
                                            )
                                          ) {
                                            const success = await deleteImage(
                                              image.id
                                            );
                                            if (
                                              success &&
                                              image.id ===
                                                userDetails?.user
                                                  ?.profileImageId
                                            ) {
                                              // If deleted image was profile image, reset it
                                              setFormData((prev) => ({
                                                ...prev,
                                                profileImage: "",
                                                profileImageId: "",
                                              }));
                                              setUserDetails((prev: any) => ({
                                                ...prev,
                                                user: {
                                                  ...prev.user,
                                                  profileImage: "",
                                                  profileImageId: "",
                                                },
                                              }));
                                            }
                                          }
                                        }}
                                      >
                                        <Trash2 className="w-4 h-4 text-white" />
                                      </button>
                                    )}
                                  </div>
                                  {userDetails?.user &&
                                    userDetails.user.profileImageId ===
                                      image.id && (
                                      <div className="absolute inset-0 bg-[#3B35C3] bg-opacity-20 flex items-center justify-center">
                                        <Check className="w-6 h-6 text-white" />
                                      </div>
                                    )}
                                </button>
                              ))
                            )}
                            {!canUploadMore && (
                              <div className="col-span-3 text-center py-4 text-red-500 text-sm">
                                Maximum image limit reached (6 images). Please
                                delete some images to upload more.
                              </div>
                            )}
                          </div>
                          <DialogFooter className="sm:justify-between">
                            <div className="relative flex items-center gap-2">
                              <input
                                type="file"
                                id="profileImage"
                                accept="image/*"
                                className="hidden"
                                onChange={handleImageUpload}
                                disabled={!isEditMode || isImageUploading}
                              />
                              <Button
                                variant="outline"
                                size="sm"
                                className={`border-[#DDDDDD] border-[0.5px] hover:bg-[#F0EFFF] hover:text-[#3B35C3] ${
                                  !isEditMode && "opacity-50 cursor-not-allowed"
                                }`}
                                onClick={() =>
                                  document
                                    .getElementById("profileImage")
                                    ?.click()
                                }
                                disabled={!isEditMode || isImageUploading}
                              >
                                {isImageUploading ? (
                                  <div className="flex items-center gap-2">
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-[#3B35C3] border-t-transparent"></div>
                                    <span>Uploading...</span>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <Upload className="w-4 h-4 mr-2" />
                                    Upload New
                                  </div>
                                )}
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleSave()}
                                className="bg-[#3B35C3] text-white hover:bg-[#3B35C3]/90 transition-colors duration-200"
                              >
                                Save
                              </Button>
                            </div>
                            {imagesError && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={refreshImages}
                              >
                                <RefreshCw className="w-4 h-4 mr-2" />
                                Retry
                              </Button>
                            )}
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                      <div className="flex-1">
                        <h3 className="text-base font-medium text-zinc-800 mb-1">
                          Profile Picture
                        </h3>
                        <p className="text-sm text-zinc-500 mb-2">
                          This will be displayed on your profile
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 bg-white text-black">
                      <div>
                        <Label htmlFor="fullName" className="text-zinc-600">
                          Full Name
                        </Label>
                        <Input
                          id="fullName"
                          defaultValue={userDetails?.user?.name || ""}
                          disabled={!isEditMode}
                          onChange={(e) =>
                            handleInputChange("name", e.target.value)
                          }
                          className="mt-1.5 border-[#DDDDDD] bg-white text-black border-[0.5px] focus:ring-[#3B35C3] focus:border-[#3B35C3] disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <Label htmlFor="occupation" className="text-zinc-600">
                          Occupation
                        </Label>
                        <Input
                          id="occupation"
                          defaultValue={userDetails?.user?.occupation || ""}
                          disabled={!isEditMode}
                          onChange={(e) =>
                            handleInputChange("occupation", e.target.value)
                          }
                          className="mt-1.5 border-[#DDDDDD] bg-white text-black border-[0.5px] focus:ring-[#3B35C3] focus:border-[#3B35C3] disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Contact Information */}
                <div className="space-y-3">
                  <h2 className="text-lg font-medium text-zinc-800">
                    Contact Information
                  </h2>
                  <Card className="p-6 border border-[#DDDDDD] border-[0.5px] bg-white shadow-none rounded-xl space-y-4">
                    <div>
                      <Label htmlFor="email" className="text-zinc-600">
                        Email
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        defaultValue={userDetails?.user?.email || ""}
                        disabled={!isEditMode}
                        onChange={(e) =>
                          handleInputChange("email", e.target.value)
                        }
                        className="mt-1.5 border-[#DDDDDD] bg-white text-black border-[0.5px] focus:ring-[#3B35C3] focus:border-[#3B35C3] disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-zinc-600">
                        Phone Number
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        defaultValue={userDetails?.user?.phoneNumber || ""}
                        disabled={!isEditMode}
                        onChange={(e) =>
                          handleInputChange("phoneNumber", e.target.value)
                        }
                        className="mt-1.5 border-[#DDDDDD] bg-white text-black border-[0.5px] focus:ring-[#3B35C3] focus:border-[#3B35C3] disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                      />
                    </div>
                  </Card>
                </div>

                {/* Wallet Settings */}
                <div className="space-y-3">
                  <h2 className="text-lg font-medium text-zinc-800">
                    Wallet Settings
                  </h2>
                  <Card className="p-6 border border-[#DDDDDD] border-[0.5px] bg-white shadow-none rounded-xl space-y-4">
                    <div>
                      <Label className="text-zinc-600">Connected Wallet</Label>
                      <div className="mt-1.5 flex items-center justify-between gap-4">
                        <div className="flex-1">
                          <Input
                            value={isConnected ? address : 'No wallet connected'}
                            disabled
                            className="border-[#DDDDDD] bg-gray-50 text-gray-500 font-mono text-sm"
                          />
                        </div>
                        {isConnected ? (
                          <Button 
                            onClick={() => disconnect()}
                            className="text-sm font-medium transition-all duration-500 flex items-center gap-2 px-6 py-0.5 rounded-full relative overflow-hidden group transform hover:scale-[1.02]"
                            style={{
                              border: '0.5px solid black',
                              background: 'transparent',
                            }}
                          >
                            <span className="!text-[12px] relative z-10 text-black font-medium">
                              Disconnect
                            </span>
                            <X className="h-4 w-4 relative z-10 text-black" />
                          </Button>
                        ) : (
                          <Button 
                            onClick={() => open()}
                            className="text-sm font-medium transition-all duration-500 flex items-center gap-2 px-6 py-0.5 rounded-full relative overflow-hidden group transform hover:scale-[1.02]"
                            style={{
                              border: '0.5px solid black',
                              background: 'transparent',
                            }}
                          >
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_60%)]" />
                            <span className="!text-[12px] relative z-10 text-black font-medium">
                              Connect Wallet
                            </span>
                            <ArrowRight className="h-4 w-4 relative z-10 text-black transition-transform duration-500 group-hover:translate-x-1" />
                          </Button>
                        )}
                      </div>
                      {isConnected && (
                        <p className="mt-2 text-xs text-gray-500">
                          Connected to {
                            chainId === ethereumMainnet.id ? 'Ethereum Mainnet' :
                            chainId === polygonMainnet.id ? 'Polygon Mainnet' :
                            chainId === polygonZkEvmTestnet.id ? 'Polygon zkEVM Testnet' :
                            chainId === polygonAmoy.id ? 'Polygon Amoy Testnet' :
                            'Unsupported Network'
                          }
                        </p>
                      )}
                    </div>

                    <div>
                      <Label className="text-zinc-600">Primary Wallet</Label>
                      <div className="mt-1.5 flex items-center justify-between gap-4">
                        <Input
                          value={userDetails?.user?.primaryWallet || 'No primary wallet set'}
                          disabled
                          className="flex-1 border-[#DDDDDD] bg-gray-50 text-gray-500 font-mono text-sm"
                        />
                        {isConnected && address !== userDetails?.user?.primaryWallet && (
                          <Button
                            onClick={handleUpdatePrimaryWallet}
                            className="bg-[#3B35C3] text-white hover:bg-[#3B35C3]/90"
                          >
                            Set as Primary
                          </Button>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-zinc-500">
                        {isConnected ? (
                          address === userDetails?.user?.primaryWallet ? 
                            "✓ Connected wallet is set as your primary wallet" :
                            "Click 'Set as Primary' to use this wallet as your primary wallet for transactions"
                        ) : (
                          "Connect a wallet to set it as your primary wallet"
                        )}
                      </p>
                    </div>
                  </Card>
                </div>

                {/* Personal Details */}
                <div className="space-y-3">
                  <h2 className="text-lg font-medium text-zinc-800">
                    Personal Details
                  </h2>
                  <Card className="p-6 border border-[#DDDDDD] border-[0.5px] bg-white shadow-none rounded-xl space-y-4">
                    <div>
                      <Label htmlFor="birthDay" className="text-zinc-600">
                        Birth Day
                      </Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            id="birthDay"
                            variant="outline"
                            disabled={!isEditMode}
                            className={`w-full justify-start text-left font-normal mt-1.5 border-[#DDDDDD] ${
                              !isEditMode 
                                ? "text-gray-500 bg-gray-50 cursor-not-allowed" 
                                : "bg-white text-zinc-800 hover:bg-zinc-50"
                            }`}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4 text-zinc-500" />
                            {formData.birthDay ? (
                              <span className="text-zinc-800">
                                {format(new Date(formData.birthDay), "MMMM d, yyyy")}
                              </span>
                            ) : userDetails?.user?.birthDay ? (
                              <span className="text-zinc-800">
                                {format(new Date(userDetails.user.birthDay), "MMMM d, yyyy")}
                              </span>
                            ) : (
                              <span className="text-zinc-500">Select your birth date</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 border-[#DDDDDD]" align="start">
                          <div className="p-3 border-b border-[#DDDDDD]">
                            <h4 className="text-sm font-medium text-zinc-800">Birth Date</h4>
                            <p className="text-xs text-zinc-500">Select your date of birth from the calendar</p>
                          </div>
                          <DatePicker
                            mode="single"
                            selected={formData.birthDay ? new Date(formData.birthDay) : userDetails?.user?.birthDay ? new Date(userDetails.user.birthDay) : undefined}
                            onSelect={(date) => {
                              if (date) {
                                handleInputChange("birthDay", date.toISOString());
                              }
                            }}
                            disabled={(date) => {
                              const today = new Date();
                              return date > today;
                            }}
                            initialFocus
                            captionLayout="dropdown-buttons"
                            fromYear={1900}
                            toYear={new Date().getFullYear()}
                            classNames={{
                              months: "space-y-4",
                              month: "space-y-4",
                              caption: "flex justify-center pt-1 relative items-center",
                              caption_label: "text-sm font-medium text-zinc-800",
                              nav: "space-x-1 flex items-center",
                              nav_button: cn(
                                "h-7 w-7 bg-transparent p-0 hover:bg-zinc-100 rounded-md transition-colors",
                                "disabled:opacity-50 disabled:hover:bg-transparent"
                              ),
                              nav_button_previous: "absolute left-1",
                              nav_button_next: "absolute right-1",
                              table: "w-full border-collapse space-y-1",
                              head_row: "flex",
                              head_cell: "text-zinc-500 rounded-md w-9 font-normal text-[0.8rem]",
                              row: "flex w-full mt-2",
                              cell: cn(
                                "relative p-0 text-center text-sm focus-within:relative focus-within:z-20",
                                "first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md"
                              ),
                              day: cn(
                                "h-9 w-9 p-0 font-normal",
                                "hover:bg-zinc-100 rounded-md transition-colors",
                                "focus:outline-none focus:ring-2 focus:ring-[#3B35C3] focus:ring-offset-2"
                              ),
                              day_selected: "bg-[#3B35C3] text-white hover:bg-[#3B35C3]/90",
                              day_today: "bg-zinc-100 text-zinc-900",
                              day_outside: "text-zinc-500 opacity-50",
                              day_disabled: "text-zinc-500 opacity-50",
                              day_range_middle: "aria-selected:bg-zinc-50 aria-selected:text-zinc-900",
                              day_hidden: "invisible",
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div>
                      <Label htmlFor="maritalStatus" className="text-zinc-600">
                        Marital Status
                      </Label>
                      <Select
                        defaultValue={
                          userDetails?.user?.maritalStatus || "single"
                        }
                        disabled={!isEditMode}
                        onValueChange={(value) =>
                          handleInputChange("maritalStatus", value)
                        }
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
                      <Label htmlFor="location" className="text-zinc-600">
                        Location
                      </Label>
                      <Input
                        id="location"
                        defaultValue={userDetails?.user?.location || ""}
                        disabled={!isEditMode}
                        onChange={(e) =>
                          handleInputChange("location", e.target.value)
                        }
                        className="mt-1.5 border-[#DDDDDD] bg-white text-black border-[0.5px] focus:ring-[#3B35C3] focus:border-[#3B35C3] disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <Label htmlFor="gender" className="text-zinc-600">
                        Gender
                      </Label>
                      <Select
                        defaultValue={userDetails?.user?.gender || ""}
                        disabled={!isEditMode}
                        onValueChange={(value) => handleInputChange("gender", value)}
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
                  <h2 className="text-lg font-medium text-zinc-800">
                    About Me
                  </h2>
                  <Card className="p-6 border border-[#DDDDDD] border-[0.5px] bg-white shadow-none rounded-xl space-y-4">
                    <div>
                      <Label htmlFor="bio" className="text-zinc-600">
                        Bio
                      </Label>
                      <textarea
                        id="bio"
                        rows={4}
                        defaultValue={userDetails?.user?.bio || ""}
                        disabled={!isEditMode}
                        onChange={(e) =>
                          handleInputChange("bio", e.target.value)
                        }
                        className="w-full mt-1.5 p-3 border-[#DDDDDD] bg-white text-black border-[0.5px] rounded-md focus:ring-[#3B35C3] focus:border-[#3B35C3] disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                      />
                    </div>
                  </Card>
                </div>

                {/* Interests Section */}
                <div className="space-y-3">
                  <h2 className="text-lg font-medium text-zinc-800">
                    Interests
                  </h2>
                  <Card className="p-6 border border-[#DDDDDD] border-[0.5px] bg-white shadow-none rounded-xl space-y-4">
                    <div>
                      <Label htmlFor="interests" className="text-zinc-600">
                        Family Activities & Hobbies
                      </Label>
                      {isEditMode && (
                        <div className="flex gap-2 mt-2">
                          <Input
                            id="new-interest"
                            value={newInterest}
                            onChange={(e) => setNewInterest(e.target.value)}
                            placeholder="Add new interest..."
                            className="border-[#DDDDDD] bg-white text-black"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleAddInterest();
                              }
                            }}
                          />
                          <Button
                            onClick={handleAddInterest}
                            disabled={!newInterest.trim()}
                            className="bg-[#3B35C3] text-white hover:bg-[#3B35C3]/90"
                          >
                            Add
                          </Button>
                        </div>
                      )}
                      <div className="flex flex-wrap gap-2 mt-2">
                        {(userDetails?.user?.interests || []).map(
                          (interest: string) => (
                            <div
                              key={interest}
                              className={`px-3 py-1 bg-[#F0EFFF] text-[#3B35C3] rounded-full text-sm flex items-center gap-2 ${
                                isEditMode ? "pr-2" : ""
                              }`}
                            >
                              {interest}
                              {isEditMode && (
                                <button
                                  onClick={() => handleDeleteInterest(interest)}
                                  className="hover:text-red-500 transition-colors"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Family Milestones */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-medium text-zinc-800">
                      Family Milestones
                    </h2>
                    {isEditMode && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (isAddingMilestone) {
                            setIsAddingMilestone(false);
                            setNewMilestone({
                              date: null,
                              title: "",
                              description: "",
                            });
                          } else {
                            setIsAddingMilestone(true);
                          }
                        }}
                        className="text-[#3B35C3] border-[#3B35C3] bg-white hover:bg-[#F0EFFF] hover:text-[#3B35C3]"
                      >
                        {isAddingMilestone ? (
                          <>
                            <Trash2 className="w-4 h-4 mr-2" />
                            Cancel
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Milestone
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                  <Card className="p-6 border border-[#DDDDDD] border-[0.5px] bg-white shadow-none rounded-xl space-y-4">
                    <div className="space-y-4">
                      {isAddingMilestone && (
                        <div className="border-b border-[#DDDDDD] pb-4 space-y-3">
                          <div>
                            <Label
                              htmlFor="milestone-date"
                              className="text-zinc-600"
                            >
                              Date
                            </Label>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  className="w-full justify-start text-left font-normal mt-1.5 border-[#DDDDDD] bg-white text-black"
                                >
                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                  {newMilestone.date
                                    ? format(newMilestone.date, "PPP")
                                    : "Pick a date"}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent
                                className="w-auto p-0"
                                align="start"
                              >
                                <DatePicker
                                  mode="single"
                                  selected={newMilestone.date || undefined}
                                  onSelect={(day) => {
                                    if (day) {
                                      setNewMilestone((prev) => ({
                                        ...prev,
                                        date: day,
                                      }));
                                    }
                                  }}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                          </div>
                          <div>
                            <Label
                              htmlFor="milestone-title"
                              className="text-zinc-600"
                            >
                              Title
                            </Label>
                            <Input
                              id="milestone-title"
                              value={newMilestone.title}
                              onChange={(e) =>
                                setNewMilestone((prev) => ({
                                  ...prev,
                                  title: e.target.value,
                                }))
                              }
                              className="mt-1.5 border-[#DDDDDD] bg-white text-black"
                            />
                          </div>
                          <div>
                            <Label
                              htmlFor="milestone-description"
                              className="text-zinc-600"
                            >
                              Description
                            </Label>
                            <textarea
                              id="milestone-description"
                              value={newMilestone.description}
                              onChange={(e) =>
                                setNewMilestone((prev) => ({
                                  ...prev,
                                  description: e.target.value,
                                }))
                              }
                              className="w-full mt-1.5 p-3 border-[#DDDDDD] bg-white text-black border-[0.5px] rounded-md"
                              rows={2}
                            />
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-[#3B35C3] border-[#3B35C3] bg-white hover:bg-[#F0EFFF] hover:text-[#3B35C3]"
                              onClick={() => {
                                setIsAddingMilestone(false);
                                setNewMilestone({
                                  date: null,
                                  title: "",
                                  description: "",
                                });
                              }}
                            >
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              onClick={handleAddMilestone}
                              disabled={
                                !newMilestone.date || !newMilestone.title
                              }
                              className="bg-[#3B35C3] text-white hover:bg-[#3B35C3]/90"
                            >
                              Add
                            </Button>
                          </div>
                        </div>
                      )}

                      {(userDetails?.user?.milestones || []).map(
                        (milestone: any) => (
                          <div
                            key={milestone._id}
                            className="flex items-start gap-4 group relative"
                          >
                            {editingMilestone === milestone._id ? (
                              <div className="flex-1 space-y-3">
                                <div>
                                  <Label
                                    htmlFor={`edit-date-${milestone._id}`}
                                    className="text-zinc-600"
                                  >
                                    Date
                                  </Label>
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <Button
                                        variant="outline"
                                        className="w-full justify-start text-left font-normal mt-1.5 border-[#DDDDDD] bg-white text-black"
                                      >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {editedMilestone?.date
                                          ? format(
                                              new Date(editedMilestone.date),
                                              "PPP"
                                            )
                                          : "Pick a date"}
                                      </Button>
                                    </PopoverTrigger>
                                    <PopoverContent
                                      className="w-auto p-0"
                                      align="start"
                                    >
                                      <DatePicker
                                        mode="single"
                                        selected={
                                          editedMilestone?.date
                                            ? new Date(editedMilestone.date)
                                            : undefined
                                        }
                                        onSelect={(day) => {
                                          if (day) {
                                            handleMilestoneEdit(
                                              "date",
                                              format(day, "yyyy/MM/dd")
                                            );
                                          }
                                        }}
                                        initialFocus
                                      />
                                    </PopoverContent>
                                  </Popover>
                                </div>
                                <div>
                                  <Label
                                    htmlFor={`edit-title-${milestone._id}`}
                                    className="text-zinc-600"
                                  >
                                    Title
                                  </Label>
                                  <Input
                                    id={`edit-title-${milestone._id}`}
                                    value={editedMilestone?.title || ""}
                                    onChange={(e) =>
                                      handleMilestoneEdit(
                                        "title",
                                        e.target.value
                                      )
                                    }
                                    className="mt-1.5 border-[#DDDDDD] bg-white text-black"
                                  />
                                </div>
                                <div>
                                  <Label
                                    htmlFor={`edit-description-${milestone._id}`}
                                    className="text-zinc-600"
                                  >
                                    Description
                                  </Label>
                                  <textarea
                                    id={`edit-description-${milestone._id}`}
                                    value={editedMilestone?.description || ""}
                                    onChange={(e) =>
                                      handleMilestoneEdit(
                                        "description",
                                        e.target.value
                                      )
                                    }
                                    className="w-full mt-1.5 p-3 border-[#DDDDDD] bg-white text-black border-[0.5px] rounded-md"
                                    rows={2}
                                  />
                                </div>
                                <div className="flex justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setEditingMilestone(null);
                                      setEditedMilestone(null);
                                    }}
                                  >
                                    Cancel
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => {
                                      if (editedMilestone) {
                                        handleUpdateMilestone(
                                          milestone._id,
                                          editedMilestone
                                        );
                                      }
                                      setEditingMilestone(null);
                                      setEditedMilestone(null);
                                    }}
                                    className="bg-[#3B35C3] text-white hover:bg-[#3B35C3]/90"
                                  >
                                    Save
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className="text-sm font-medium text-[#3B35C3] min-w-[60px]">
                                  {new Date(milestone.date).toLocaleDateString(
                                    "en-US",
                                    {
                                      month: "2-digit",
                                      day: "2-digit",
                                      year: "numeric",
                                    }
                                  )}
                                </div>
                                <div className="flex-1">
                                  <h4 className="text-sm font-medium text-zinc-800">
                                    {milestone.title}
                                  </h4>
                                  <p className="text-sm text-zinc-500">
                                    {milestone.description}
                                  </p>
                                </div>
                                {isEditMode && (
                                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => {
                                        setEditingMilestone(milestone._id);
                                        setEditedMilestone(milestone);
                                      }}
                                      className="h-8 w-8 p-0"
                                    >
                                      <FileText className="h-4 w-4 text-zinc-500" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() =>
                                        handleDeleteMilestone(milestone._id)
                                      }
                                      className="h-8 w-8 p-0 hover:text-red-500"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        )
                      )}

                      {userDetails?.user?.milestones?.length === 0 && (
                        <div className="text-center py-8 text-zinc-500">
                          No milestones added yet
                        </div>
                      )}
                    </div>
                  </Card>
                </div>

                {/* Family Role & Contributions */}
                <div className="space-y-3">
                  <h2 className="text-lg font-medium text-black">
                    Family Role & Contributions
                  </h2>
                  <Card className="p-6 border border-[#DDDDDD] border-[0.5px] bg-white shadow-none rounded-xl space-y-4">
                    <div>
                      <Label htmlFor="familyRole" className="text-zinc-600">
                        Role in Family
                      </Label>
                      <div className="relative">
                        <div className="flex items-center mt-1.5 text-black b-rounded-lg border border-[#DDDDDD] bg-white px-3">
                          <Search className="h-4 w-4 shrink-0 opacity-50 text-black" />
                          <input
                            placeholder={
                              formData.familyRole || 
                              userDetails?.user?.familyRole || 
                              "Search role or type custom role..."
                            }
                            value={searchValue}
                            disabled={!isEditMode}
                            onChange={(e) => {
                              setSearchValue(e.target.value);
                              setIsSearching(true);
                            }}
                            onFocus={() => isEditMode && setIsSearching(true)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && searchValue) {
                                handleCustomRoleSubmit(searchValue);
                                setIsSearching(false);
                              }
                              if (e.key === "Escape") {
                                setIsSearching(false);
                              }
                            }}
                            className="flex h-11 w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 border-none focus:ring-0 pl-2 disabled:bg-gray-50 disabled:text-gray-500"
                          />
                        </div>

                        {isSearching && (
                          <div className="absolute w-full z-50 mt-1 bg-white border border-[#DDDDDD] rounded-lg shadow-lg">
                            <Command className="rounded-lg">
                              <CommandList>
                                <CommandEmpty>
                                  Press enter to set "{searchValue}" as your
                                  custom role
                                </CommandEmpty>
                                <CommandGroup
                                  heading="Predefined Roles"
                                  className="text-zinc-600 bg-white"
                                >
                                  <CommandItem
                                    value="historian"
                                    onSelect={(value) => {
                                      handleRoleSelect(value);
                                      setIsSearching(false);
                                    }}
                                    className={
                                      selectedRole === "historian"
                                        ? "bg-[#F0EFFF] text-[#3B35C3]"
                                        : "text-zinc-800"
                                    }
                                  >
                                    Family Historian
                                  </CommandItem>
                                  <CommandItem
                                    value="organizer"
                                    onSelect={(value) => {
                                      handleRoleSelect(value);
                                      setIsSearching(false);
                                    }}
                                    className={
                                      selectedRole === "organizer"
                                        ? "bg-[#F0EFFF] text-[#3B35C3]"
                                        : "text-zinc-800"
                                    }
                                  >
                                    Event Organizer
                                  </CommandItem>
                                  <CommandItem
                                    value="storyteller"
                                    onSelect={(value) => {
                                      handleRoleSelect(value);
                                      setIsSearching(false);
                                    }}
                                    className={
                                      selectedRole === "storyteller"
                                        ? "bg-[#F0EFFF] text-[#3B35C3]"
                                        : "text-zinc-800"
                                    }
                                  >
                                    Storyteller
                                  </CommandItem>
                                  <CommandItem
                                    value="photographer"
                                    onSelect={(value) => {
                                      handleRoleSelect(value);
                                      setIsSearching(false);
                                    }}
                                    className={
                                      selectedRole === "photographer"
                                        ? "bg-[#F0EFFF] text-[#3B35C3]"
                                        : "text-zinc-800"
                                    }
                                  >
                                    Family Photographer
                                  </CommandItem>
                                  <CommandItem
                                    value="genealogist"
                                    onSelect={(value) => {
                                      handleRoleSelect(value);
                                      setIsSearching(false);
                                    }}
                                    className={
                                      selectedRole === "genealogist"
                                        ? "bg-[#F0EFFF] text-[#3B35C3]"
                                        : "text-zinc-800"
                                    }
                                  >
                                    Family Genealogist
                                  </CommandItem>
                                  <CommandItem
                                    value="keeper"
                                    onSelect={(value) => {
                                      handleRoleSelect(value);
                                      setIsSearching(false);
                                    }}
                                    className={
                                      selectedRole === "keeper"
                                        ? "bg-[#F0EFFF] text-[#3B35C3]"
                                        : "text-zinc-800"
                                    }
                                  >
                                    Family Keeper
                                  </CommandItem>
                                  <CommandItem
                                    value="coordinator"
                                    onSelect={(value) => {
                                      handleRoleSelect(value);
                                      setIsSearching(false);
                                    }}
                                    className={
                                      selectedRole === "coordinator"
                                        ? "bg-[#F0EFFF] text-[#3B35C3]"
                                        : "text-zinc-800"
                                    }
                                  >
                                    Family Coordinator
                                  </CommandItem>
                                  <CommandItem
                                    value="archivist"
                                    onSelect={(value) => {
                                      handleRoleSelect(value);
                                      setIsSearching(false);
                                    }}
                                    className={
                                      selectedRole === "archivist"
                                        ? "bg-[#F0EFFF] text-[#3B35C3]"
                                        : "text-zinc-800"
                                    }
                                  >
                                    Family Archivist
                                  </CommandItem>
                                </CommandGroup>
                                <CommandSeparator />

                                {/* Custom Roles for later */}
                                {/* <CommandGroup
                                  heading="Common Custom Roles"
                                  className="text-zinc-600 bg-white"
                                >
                                  <CommandItem
                                    value="grandparent"
                                    onSelect={(value) => {
                                      handleRoleSelect(value);
                                      setIsSearching(false);
                                    }}
                                    className={
                                      selectedRole === "grandparent"
                                        ? "bg-[#F0EFFF] text-[#3B35C3]"
                                        : "text-zinc-800"
                                    }
                                  >
                                    Grandparent
                                  </CommandItem>
                                  <CommandItem
                                    value="parent"
                                    onSelect={(value) => {
                                      handleRoleSelect(value);
                                      setIsSearching(false);
                                    }}
                                    className={
                                      selectedRole === "parent"
                                        ? "bg-[#F0EFFF] text-[#3B35C3]"
                                        : "text-zinc-800"
                                    }
                                  >
                                    Parent
                                  </CommandItem>
                                  <CommandItem
                                    value="sibling"
                                    onSelect={(value) => {
                                      handleRoleSelect(value);
                                      setIsSearching(false);
                                    }}
                                    className={
                                      selectedRole === "sibling"
                                        ? "bg-[#F0EFFF] text-[#3B35C3]"
                                        : "text-zinc-800"
                                    }
                                  >
                                    Sibling
                                  </CommandItem>
                                  <CommandItem
                                    value="cousin"
                                    onSelect={(value) => {
                                      handleRoleSelect(value);
                                      setIsSearching(false);
                                    }}
                                    className={
                                      selectedRole === "cousin"
                                        ? "bg-[#F0EFFF] text-[#3B35C3]"
                                        : "text-zinc-800"
                                    }
                                  >
                                    Cousin
                                  </CommandItem>
                                  <CommandItem
                                    value="aunt-uncle"
                                    onSelect={(value) => {
                                      handleRoleSelect(value);
                                      setIsSearching(false);
                                    }}
                                    className={
                                      selectedRole === "aunt-uncle"
                                        ? "bg-[#F0EFFF] text-[#3B35C3]"
                                        : "text-zinc-800"
                                    }
                                  >
                                    Aunt/Uncle
                                  </CommandItem>
                                </CommandGroup> */}
                              </CommandList>
                            </Command>
                          </div>
                        )}
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <p className="text-sm text-zinc-500">
                          {formData.familyRole ? 
                            `Selected role: ${formData.familyRole.charAt(0).toUpperCase() + formData.familyRole.slice(1)}` : 
                            userDetails?.user?.familyRole ? 
                              `Current role: ${userDetails.user.familyRole}` : 
                              'No role selected'}
                        </p>
                        {(formData.familyRole || userDetails?.user?.familyRole) && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedRole("");
                              setCustomRole("");
                              setSearchValue("");
                              setIsSearching(false);
                              handleInputChange("familyRole", "");
                            }}
                            className="text-sm text-zinc-500 hover:text-zinc-800"
                          >
                            Reset
                          </Button>
                        )}
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="contributions" className="text-zinc-600">
                        Recent Contributions
                      </Label>
                      <div className="mt-2 space-y-2">
                        {(userDetails?.user?.contributions || []).map(
                          (contribution: string, index: number) => (
                            <div
                              key={index}
                              className="flex items-center gap-2 text-sm text-zinc-600"
                            >
                              {index === 0 && (
                                <FileImage
                                  size={16}
                                  className="text-[#3B35C3]"
                                />
                              )}
                              {index === 1 && (
                                <FileText
                                  size={16}
                                  className="text-[#3B35C3]"
                                />
                              )}
                              {index === 2 && (
                                <Calendar
                                  size={16}
                                  className="text-[#3B35C3]"
                                />
                              )}
                              <span>{contribution}</span>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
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
    </div>
  );
}
