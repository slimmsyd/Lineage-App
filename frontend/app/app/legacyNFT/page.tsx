"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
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
import { Label } from "@/components/ui/label";
import {
  Star,
  Upload,
  Image as ImageIcon,
  FileText,
  Film,
  Music,
  Plus,
  Info,
  Lock,
  Calendar,
  Loader2,
  X,
  ArrowRight,
} from "lucide-react";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { RightDashboard } from "@/components/RightDashboard";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import NFTCapsuleImage from "@/public/dashboard/NFTCapsule.png";

interface NFTCapsule {
  id: string;
  title: string;
  description: string;
  mediaUrl: string;
  type: "image" | "video" | "audio" | "document";
  status: "draft" | "minting" | "minted";
  date: string;
}

export default function LegacyNFTPage() {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [capsules, setCapsules] = useState<NFTCapsule[]>([
    {
      id: "1",
      title: "First Family Photo",
      description: "Our first family photo after moving to the new house",
      mediaUrl: "/placeholder-image.jpg",
      type: "image",
      status: "minted",
      date: "2024-03-15",
    },
    // Add more sample capsules as needed
  ]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleNavigation = (page: string) => {
    router.push(`/app/${page}`);
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      <DashboardSidebar
        activePage="legacyNFT"
        onNavigate={handleNavigation}
        userName="User"
        userAvatar="/dashboard/avatar.jpeg"
        rewardPoints={10}
      />

      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={100}>
          <div className="flex-1 flex flex-col h-screen overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-zinc-200">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-semibold text-zinc-800">
                    Legacy NFT Capsules
                  </h1>
                  <p className="text-sm text-zinc-500">
                    Preserve your family memories as unique digital collectibles
                  </p>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button 
                      className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90 transition-all"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create NFT Capsule
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px] bg-gradient-to-b from-white to-gray-50 border-0 p-0 overflow-hidden">
                    {/* Top Decorative Banner */}
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 w-full" />
                    
                    {/* Close Button */}
                    <button
                      onClick={() => {
                        setSelectedFile(null);
                        setPreviewUrl(null);
                      }}
                      className="absolute right-4 top-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
                    >
                      <X className="h-4 w-4 text-gray-500" />
                    </button>
                    
                    <div className="p-6">
                      <DialogHeader className="space-y-6">
                        {/* Logo Container */}
                        <div className="flex justify-center w-full">
                          <div className="w-full max-w-[200px]">
                            <div className="relative">
                              {/* Decorative background glow */}
                              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 blur-2xl rounded-full" />
                              <div className="relative z-10 p-4">
                                {/* <Image
                                  src={NFTCapsuleImage}
                                  alt="NFT Capsule"
                                  width={60}
                                  height={60}
                                  className="w-full h-auto object-contain"
                                  priority
                                /> */}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Title & Description */}
                        <div className="space-y-2 text-center">
                          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                            Create Legacy NFT Capsule
                          </DialogTitle>
                          <DialogDescription className="text-gray-600 text-base max-w-sm mx-auto">
                            Preserve your cherished family memories forever on the blockchain
                          </DialogDescription>
                        </div>
                      </DialogHeader>

                      <div className="mt-8 space-y-6">
                        {/* Upload Card */}
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 space-y-4">
                          <div className="space-y-4">
                            <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center transition-all hover:border-indigo-500/50 hover:bg-indigo-50/50">
                              {previewUrl ? (
                                <div className="relative aspect-square w-full max-w-[300px] mx-auto">
                                  <Image
                                    src={previewUrl}
                                    alt="Preview"
                                    fill
                                    className="object-cover rounded-lg"
                                  />
                                  <button
                                    onClick={() => {
                                      setSelectedFile(null);
                                      setPreviewUrl(null);
                                    }}
                                    className="absolute -top-2 -right-2 p-1 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </div>
                              ) : (
                                <div className="space-y-4">
                                  <div className="mx-auto w-12 h-12 rounded-full bg-gradient-to-r from-indigo-500/10 to-purple-500/10 flex items-center justify-center">
                                    <Upload className="w-6 h-6 text-indigo-500" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-900">
                                      Drop your media here or browse
                                    </p>
                                    <p className="text-xs text-gray-500 mt-1">
                                      Support for images, videos, audio, and documents
                                    </p>
                                  </div>
                                  <Input
                                    type="file"
                                    className="hidden"
                                    onChange={handleFileSelect}
                                    accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
                                    id="nft-media"
                                  />
                                  <Button
                                    variant="outline"
                                    onClick={() => document.getElementById("nft-media")?.click()}
                                    className="border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50"
                                  >
                                    Choose File
                                  </Button>
                                </div>
                              )}
                            </div>

                            <div className="space-y-4">
                              <div>
                                <Label htmlFor="title" className="text-sm font-medium text-gray-900">
                                  Title your memory
                                </Label>
                                <Input
                                  id="title"
                                  placeholder="e.g., Grandma's 90th Birthday"
                                  className="mt-1.5 border-gray-200 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500"
                                />
                              </div>
                              <div>
                                <Label htmlFor="description" className="text-sm font-medium text-gray-900">
                                  Tell the story
                                </Label>
                                <textarea
                                  id="description"
                                  className="w-full min-h-[100px] mt-1.5 p-3 rounded-md border border-gray-200 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500"
                                  placeholder="Share the story behind this memory..."
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Info Card */}
                        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-100">
                          <h4 className="text-sm font-semibold text-indigo-900 mb-3 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                            NFT Capsule includes
                          </h4>
                          <ul className="space-y-3">
                            {[
                              'Permanent blockchain storage',
                              'High-resolution media support',
                              'Detailed memory description',
                              'Timestamp certification',
                            ].map((feature, index) => (
                              <li key={index} className="flex items-center gap-3 text-sm text-indigo-700">
                                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100">
                                  <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                                </div>
                                {feature}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <DialogFooter className="mt-8">
                        <Button
                          variant="outline"
                          className="flex-1 border-gray-200 hover:bg-gray-50"
                          onClick={() => {
                            setSelectedFile(null);
                            setPreviewUrl(null);
                          }}
                        >
                          Save as Draft
                        </Button>
                        <Button
                          onClick={() => {/* Handle minting */}}
                          disabled={!selectedFile || isUploading}
                          className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isUploading ? (
                            <span className="flex items-center justify-center gap-2">
                              <Loader2 className="w-5 h-5 animate-spin" />
                              Minting...
                            </span>
                          ) : (
                            'Mint NFT'
                          )}
                        </Button>
                      </DialogFooter>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {capsules.map((capsule) => (
                  <Card 
                    key={capsule.id} 
                    className="group relative overflow-hidden border border-gray-100 hover:border-indigo-100 transition-all duration-300 hover:shadow-lg hover:shadow-indigo-100/20"
                  >
                    {/* Media Container */}
                    <div className="aspect-square relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent z-10" />
                      <Image
                        src={capsule.mediaUrl}
                        alt={capsule.title}
                        fill
                        className="object-cover transform group-hover:scale-105 transition-transform duration-500"
                      />
                      
                      {/* Status Badge */}
                      <div className="absolute top-3 right-3 z-20">
                        <div className={cn(
                          "px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md transition-colors duration-200",
                          capsule.status === "minted" 
                            ? "bg-indigo-500/10 text-indigo-500 border border-indigo-200/20" 
                            : capsule.status === "minting" 
                            ? "bg-purple-500/10 text-purple-500 border border-purple-200/20"
                            : "bg-gray-500/10 text-gray-500 border border-gray-200/20"
                        )}>
                          <div className="flex items-center gap-1.5">
                            {capsule.status === "minted" && <Lock className="w-3 h-3" />}
                            {capsule.status === "minting" && <Loader2 className="w-3 h-3 animate-spin" />}
                            {capsule.status === "draft" && <FileText className="w-3 h-3" />}
                            {capsule.status.charAt(0).toUpperCase() + capsule.status.slice(1)}
                          </div>
                        </div>
                      </div>

                      {/* Type Badge */}
                      <div className="absolute top-3 left-3 z-20">
                        <div className="px-3 py-1 rounded-full text-xs font-medium bg-white/90 text-gray-700 backdrop-blur-md border border-gray-200/20 flex items-center gap-1.5">
                          {capsule.type === "image" && <ImageIcon className="w-3 h-3" />}
                          {capsule.type === "video" && <Film className="w-3 h-3" />}
                          {capsule.type === "audio" && <Music className="w-3 h-3" />}
                          {capsule.type === "document" && <FileText className="w-3 h-3" />}
                          {capsule.type.charAt(0).toUpperCase() + capsule.type.slice(1)}
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 space-y-4">
                      <div className="space-y-2">
                        <CardTitle className="text-lg font-semibold text-gray-900 line-clamp-1">
                          {capsule.title}
                        </CardTitle>
                        <CardDescription className="text-sm text-gray-500 line-clamp-2">
                          {capsule.description}
                        </CardDescription>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                        <div className="flex items-center gap-1.5 text-sm text-gray-500">
                          <Calendar className="w-4 h-4 text-indigo-500" />
                          {new Date(capsule.date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-indigo-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        >
                          View Details
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                      </div>
                    </div>

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle />

        <ResizablePanel defaultSize={25} minSize={20}>
          <RightDashboard
            userName="User"
            userAvatar="/dashboard/avatar.jpeg"
            userRole="Member"
            familyMemberCount={0}
            onInvite={() => {}}
            onSendMessage={() => {}}
          />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
} 