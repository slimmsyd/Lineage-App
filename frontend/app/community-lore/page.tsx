'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollText, BookOpen, Users, Shield, Upload, FileText, Globe, History, ArrowLeft, Sparkles, Bookmark, X, Database, ArrowRight } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import Image from 'next/image';
import { cn } from "@/lib/utils";
import { uploadFileToArweave } from '@/utils/arweave';
import { useWeb3Modal } from '@web3modal/wagmi/react'
import { useAccount, useDisconnect, useChainId } from 'wagmi'
import { polygonZkEvmTestnet, polygonAmoy, ethereumMainnet, polygonMainnet } from "@/lib/networks"

interface Story {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string;
  type: 'text' | 'image' | 'video';
  status: 'draft' | 'pending' | 'validated';
  validations: number;
  mediaUrl?: string;
  previewImageUrl?: string;
}

export default function CommunityLore() {
  const { address, isConnected } = useAccount()
  const { disconnect } = useDisconnect()
  const { open } = useWeb3Modal()
  const chainId = useChainId()

  const [activeTab, setActiveTab] = useState('stories');
  const [stories, setStories] = useState<Story[]>([]);
  const [isAddingStory, setIsAddingStory] = useState(false);
  const [newStory, setNewStory] = useState<{
    title: string;
    content: string;
    type: 'text' | 'image' | 'video';
    mediaUrl?: string;
    previewImageUrl?: string;
  }>({
    title: '',
    content: '',
    type: 'text'
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [customPreviewFile, setCustomPreviewFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        
        // Upload to Arweave
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData
        });
        
        const data = await response.json();
        if (data.success) {
          toast.success('File uploaded successfully');
          // Handle the uploaded file URI
          setNewStory(prev => ({
            ...prev,
            mediaUrl: data.uri
          }));
        }
      } catch (error) {
        console.error('Error uploading file:', error);
        toast.error('Failed to upload file');
      }
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg'],
      'audio/*': ['.mp3', '.wav'],
      'video/*': ['.mp4', '.mov']
    }
  });

  const handleAddStory = async () => {
    if (!newStory.title || !newStory.content) {
      toast.error('Please fill in all required fields');
      return;
    }

    const story: Story = {
      id: Date.now().toString(),
      ...newStory,
      author: 'Current User', // Replace with actual user name
      date: new Date().toISOString().split('T')[0],
      status: 'pending',
      validations: 0
    };

    setStories(prev => [...prev, story]);
    setNewStory({ title: '', content: '', type: 'text' });
    setIsAddingStory(false);
    toast.success('Story added successfully');
  };

  const handleValidate = async (storyId: string) => {
    setStories(prev =>
      prev.map(story =>
        story.id === storyId
          ? {
              ...story,
              validations: 1,
              status: 'validated'
            }
          : story
      )
    );
    toast.success('Story validated and archived');
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file: File) => {
    if (file.type.startsWith('video/')) {
      setSelectedFile(file);
      // Reset preview file when selecting a new video
      setCustomPreviewFile(null);
    } else if (file.type.startsWith('image/')) {
      setSelectedFile(file);
    } else {
      toast.error('Unsupported file type');
    }
  };

  const renderPreview = () => {
    if (!selectedFile) return null;

    if (selectedFile.type.startsWith('video/')) {
      return (
        <div className="space-y-4">
          <video 
            className="w-full rounded-lg"
            controls
            src={URL.createObjectURL(selectedFile)}
          />
          {!customPreviewFile && (
            <div className="p-4 bg-amber-50 rounded-lg">
              <p className="text-sm text-amber-800">
                Please add a preview image for your video
              </p>
            </div>
          )}
        </div>
      );
    }

    return (
      <Image
        src={URL.createObjectURL(selectedFile)}
        alt="Preview"
        width={400}
        height={300}
        className="w-full rounded-lg"
      />
    );
  };

  const handleCreateNFT = async () => {
    try {
      setIsUploading(true);
      
      const mediaType = selectedFile?.type.startsWith('video/') ? 'video' : 'image';
      
      // Track both URLs separately
      let mediaUrl = '';
      let previewImageUrl = '';
      
      console.log('Starting uploads with:', {
        isVideo: mediaType === 'video',
        hasPreviewFile: !!customPreviewFile,
        mainFileName: selectedFile?.name,
        previewFileName: customPreviewFile?.name
      });

      // For videos, upload both files
      if (mediaType === 'video') {
        if (!customPreviewFile) {
          throw new Error('Preview image required for video uploads');
        }

        // Upload preview image first
        console.log('Uploading preview image...');
        const previewUpload = await uploadFileToArweave(customPreviewFile, true);
        previewImageUrl = previewUpload.arweaveUrl;
        console.log('Preview image uploaded:', previewImageUrl);

        // Then upload video
        console.log('Uploading video file...');
        const videoUpload = await uploadFileToArweave(selectedFile!, false);
        mediaUrl = videoUpload.arweaveUrl;
        console.log('Video uploaded:', mediaUrl);
      } else {
        // For non-videos, just upload the main file
        const mainUpload = await uploadFileToArweave(selectedFile!, false);
        mediaUrl = mainUpload.arweaveUrl;
        previewImageUrl = mainUpload.arweaveUrl; // Same URL for non-videos
      }

      const story: Story = {
        id: Date.now().toString(),
        title: newStory.title,
        content: newStory.content,
        author: 'Current User', // Replace with actual user name
        date: new Date().toISOString().split('T')[0],
        status: 'pending',
        validations: 0,
        type: mediaType,
        mediaUrl,
        previewImageUrl: mediaType === 'video' ? previewImageUrl : mediaUrl
      };

      setStories(prev => [...prev, story]);
      setNewStory({ title: '', content: '', type: 'text' });
      setIsAddingStory(false);
      toast.success('Story added successfully');

    } catch (error: any) {
      console.error('Error creating story:', error);
      toast.error('Failed to create story', {
        description:  error.message || 'Please try again'
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <Dialog open={isAddingStory} onOpenChange={setIsAddingStory}>
        <DialogContent className="sm:max-w-[600px] bg-gradient-to-b from-white to-gray-50/80 p-0 overflow-hidden border-0">
          <div className="relative h-48 bg-gradient-to-br from-purple-600 to-indigo-600 overflow-hidden">
            <div className="absolute inset-0">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/5 rounded-full" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-white/5 rounded-full" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/30" />
            <div className="relative h-full flex flex-col justify-between p-6">
              <Button 
                variant="ghost" 
                className="self-end text-white hover:bg-white/20 h-8 w-8 p-0"
                onClick={() => setIsAddingStory(false)}
              >
                <X className="h-4 w-4" />
              </Button>
              <div>
                <h2 className="text-xl font-semibold text-white mb-2">Create New Story</h2>
                <p className="text-sm text-white/90 max-w-md">
                  Share your family's history and preserve it for generations to come
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="space-y-5">
              <div>
                <label className="text-xs font-medium text-gray-700 mb-1.5 block">
                  Story Title
                </label>
                <Input
                  value={newStory.title}
                  onChange={(e) => setNewStory(prev => ({ ...prev, title: e.target.value }))}
                  className="h-10 bg-white text-black border-gray-200 focus:border-purple-400 focus:ring-purple-400/10"
                  placeholder="Enter a title for your story"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 mb-1.5 block">
                  Story Content
                </label>
                <Textarea
                  value={newStory.content}
                  onChange={(e) => setNewStory(prev => ({ ...prev, content: e.target.value }))}
                  className="min-h-[150px] resize-none bg-white text-black border-gray-200 focus:border-purple-400 focus:ring-purple-400/10"
                  placeholder="Share your family's story..."
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 mb-1.5 block">
                  Media Upload
                </label>
                <div 
                  className={cn(
                    "border-2 border-dashed rounded-xl p-4 text-center transition-all",
                    isDragging 
                      ? "border-indigo-500 bg-indigo-50/80" 
                      : "border-gray-200 hover:border-indigo-500/50 hover:bg-indigo-50/50"
                  )}
                  onDragEnter={handleDragEnter}
                  onDragLeave={handleDragLeave}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                >
                  {selectedFile ? (
                    renderPreview()
                  ) : (
                    <div className="space-y-3">
                      <div className="mx-auto w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-r from-indigo-500/10 to-purple-500/10">
                        <Upload className="w-6 h-6 text-indigo-500" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-gray-900">
                          {isDragging ? 'Drop your file here' : 'Drop your media here or browse'}
                        </p>
                        <p className="text-xs text-gray-500">
                          Support for images and videos
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="px-6 py-4 bg-gradient-to-b from-gray-50 to-white border-t border-gray-100">
            <Button
              variant="ghost"
              onClick={() => {
                setIsAddingStory(false);
                setNewStory({ title: '', content: '', type: 'text' });
              }}
              className="h-9 text-gray-500 hover:text-gray-900 hover:bg-gray-100"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateNFT}
              disabled={!newStory.title || !newStory.content || isUploading}
              className={cn(
                "h-9 bg-gradient-to-r from-purple-600 to-indigo-600 text-white",
                "hover:from-purple-700 hover:to-indigo-700 shadow-sm hover:shadow-md transition-all",
                "disabled:from-gray-100 disabled:to-gray-100 disabled:text-gray-400 disabled:shadow-none"
              )}
            >
              {isUploading ? (
                <>
                  <span className="text-xs tracking-wide">Uploading...</span>
                </>
              ) : (
                <>
                  <span className="text-xs tracking-wide">Create Story</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-gray-50 relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
          <div className="absolute -bottom-8 left-1/3 w-96 h-96 bg-pink-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000" />
        </div>

        {/* Navigation Bar */}
        <nav className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-14">
              <div className="flex items-center">
                <Link href="/dashboard" className="flex items-center text-gray-600 hover:text-gray-900 transition-colors">
                  <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
                  <span className="text-xs font-medium tracking-wide">Back to Dashboard</span>
                </Link>
              </div>
              <div className="flex items-center gap-3">
                <Button 
                  onClick={() => setActiveTab('validation')}
                  variant="ghost" 
                  className="h-8 text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  size="sm"
                >
                  <Shield className="w-3.5 h-3.5 mr-1.5" />
                  <span className="text-xs tracking-wide">Archive Queue</span>
                </Button>
                {isConnected ? (
                  <Button 
                    onClick={() => disconnect()}
                    className="h-8 text-sm font-medium transition-all duration-500 flex items-center justify-center gap-2 px-4 py-2 rounded-full relative overflow-hidden group transform hover:scale-[1.02]"
                    style={{
                      border: '0.5px solid black',
                      background: 'transparent',
                    }}
                  >
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_60%)]" />
                    <span className="!text-[12px] relative z-10 text-black font-medium truncate">
                      {`${address?.slice(0, 6)}...${address?.slice(-4)}`}
                    </span>
                    <X className="h-4 w-4 relative z-10 text-black transition-transform duration-500 group-hover:translate-x-1" />
                  </Button>
                ) : (
                  <Button 
                    onClick={() => open()}
                    className="h-8 text-sm font-medium transition-all duration-500 flex items-center justify-center gap-2 px-4 py-2 rounded-full relative overflow-hidden group transform hover:scale-[1.02]"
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
                <Button 
                  onClick={() => setIsAddingStory(true)}
                  className="h-8 bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700"
                  size="sm"
                  disabled={!isConnected}
                >
                  <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                  <span className="text-xs tracking-wide">New Story</span>
                </Button>
              </div>
            </div>
          </div>
        </nav>

        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <header className="mb-8 text-center relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-2"
            >
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-2xl p-3 shadow-sm">
                  <Bookmark className="w-full h-full text-purple-600" />
                </div>
              </div>
              <h1 className="text-2xl font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 text-transparent bg-clip-text tracking-tight">
                Community Lore
              </h1>
              <p className="text-sm text-gray-500 max-w-xl mx-auto tracking-wide leading-relaxed">
                Preserve your family's cultural heritage and ancestral stories in an immutable, 
                decentralized format. Each story is archived permanently.
              </p>
            </motion.div>
          </header>

          <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <div className="flex justify-center">
              <TabsList className="bg-white border border-gray-100 p-0.5 shadow-sm">
                <TabsTrigger 
                  value="stories" 
                  className="text-xs px-3 py-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white"
                >
                  <ScrollText className="w-3.5 h-3.5 mr-1.5" />
                  Stories
                </TabsTrigger>
                <TabsTrigger 
                  value="artifacts" 
                  className="text-xs px-3 py-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white"
                >
                  <History className="w-3.5 h-3.5 mr-1.5" />
                  Artifacts
                </TabsTrigger>
                <TabsTrigger 
                  value="validation" 
                  className="text-xs px-3 py-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white"
                >
                  <Shield className="w-3.5 h-3.5 mr-1.5" />
                  Archive
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="stories" className="space-y-6">
              {stories.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {stories.map((story) => (
                    <motion.div
                      key={story.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Card className="group hover:shadow-md transition-all duration-300 bg-white border-gray-100 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-bl-3xl opacity-50" />
                        
                        <CardHeader className="p-4 pb-3">
                          <CardTitle className="text-sm font-medium text-gray-900 leading-snug">{story.title}</CardTitle>
                          <CardDescription className="text-xs text-gray-500 tracking-wide">
                            By {story.author} • {story.date}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                          {story.mediaUrl && (
                            <div className="relative w-full h-32 mb-3 rounded-lg overflow-hidden">
                              <Image
                                src={story.mediaUrl}
                                alt={story.title}
                                fill
                                className="object-cover"
                              />
                            </div>
                          )}
                          <p className="text-xs text-gray-600 mb-3 line-clamp-3 leading-relaxed">{story.content}</p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className={`
                                px-2 py-0.5 rounded-full text-[10px] font-medium tracking-wide
                                ${story.status === 'validated' 
                                  ? 'bg-green-50 text-green-600' 
                                  : 'bg-amber-50 text-amber-600'
                                }
                              `}>
                                {story.status === 'validated' ? 'Archived' : 'Pending Archive'}
                              </div>
                            </div>
                            {story.status !== 'validated' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-purple-50 hover:text-purple-600"
                                onClick={() => handleValidate(story.id)}
                              >
                                <span className="text-[10px] font-medium tracking-wide">Archive Story</span>
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-3 mb-4">
                    <ScrollText className="w-full h-full text-purple-600" />
                  </div>
                  <h3 className="text-sm font-medium text-gray-900 mb-1">No Stories Yet</h3>
                  <p className="text-xs text-gray-500 text-center max-w-md mb-4">
                    Start preserving your family's stories by adding your first entry.
                  </p>
                  <Button
                    onClick={() => setIsAddingStory(true)}
                    className="h-8 bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700"
                    size="sm"
                  >
                    <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                    <span className="text-xs tracking-wide">Add First Story</span>
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="artifacts" className="space-y-6">
              <div className="flex flex-col items-center justify-center py-12">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-3 mb-4">
                  <History className="w-full h-full text-purple-600" />
                </div>
                <h3 className="text-sm font-medium text-gray-900 mb-1">No Artifacts Yet</h3>
                <p className="text-xs text-gray-500 text-center max-w-md">
                  Start preserving your family's physical artifacts by digitizing and uploading them here.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="validation" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card className="bg-white border-gray-100 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-bl-[6rem] opacity-50" />
                  
                  <CardHeader className="p-4 pb-3">
                    <CardTitle className="text-sm font-medium text-gray-900">Archive Guidelines</CardTitle>
                    <CardDescription className="text-xs text-gray-500 tracking-wide">
                      Ensure the authenticity and accuracy of community contributions
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="p-1.5 rounded-lg bg-gradient-to-br from-purple-50 to-indigo-50">
                          <BookOpen className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                          <h3 className="text-xs font-medium mb-1 text-gray-900">Historical Accuracy</h3>
                          <p className="text-[11px] text-gray-600 leading-relaxed">
                            Verify dates, names, and events against family records
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="p-1.5 rounded-lg bg-gradient-to-br from-purple-50 to-indigo-50">
                          <Globe className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                          <h3 className="text-xs font-medium mb-1 text-gray-900">Cultural Context</h3>
                          <p className="text-[11px] text-gray-600 leading-relaxed">
                            Ensure stories respect and accurately represent cultural traditions
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white border-gray-100 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-bl-[6rem] opacity-50" />
                  
                  <div className="flex flex-col items-center justify-center p-8">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-2.5 mb-3">
                      <Shield className="w-full h-full text-purple-600" />
                    </div>
                    <h3 className="text-sm font-medium text-gray-900 mb-1">Archive Queue Empty</h3>
                    <p className="text-xs text-gray-500 text-center max-w-md">
                      No stories are currently waiting to be archived.
                    </p>
                  </div>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
} 