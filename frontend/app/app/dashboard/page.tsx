"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
} from "lucide-react"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { useState } from "react"
import { useArweaveUpload } from "@/hooks/useArweaveUpload";

interface TransactionDetails {
  id: string;
  status: string;
  timestamp: string;
  size: number;
  type: string;
}

export default function Dashboard() {
  const [dragActive, setDragActive] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [uploadStatus, setUploadStatus] = useState<{ [key: string]: string }>({})
  const [transactions, setTransactions] = useState<{ [key: string]: TransactionDetails }>({})

  const { uploadFile, uploadProgress, isUploading, error } = useArweaveUpload({
    userId: "user123",
    familyId: "family456"
  });

  const handleUploadToArweave = async () => {
    for (const file of selectedFiles) {
      try {
        setUploadStatus(prev => ({ ...prev, [file.name]: 'uploading' }));
        const result = await uploadFile(file);
        
        if (result.status === 'success') {
          setUploadStatus(prev => ({ ...prev, [file.name]: 'success' }));
          
          // Store transaction details
          setTransactions(prev => ({
            ...prev,
            [file.name]: {
              id: result.transactionId,
              status: 'success',
              timestamp: new Date().toISOString(),
              size: file.size,
              type: file.type
            }
          }));

          // Log detailed information
          console.log('Transaction Details:', {
            fileName: file.name,
            transactionId: result.transactionId,
            fileSize: `${(file.size / 1024).toFixed(2)} KB`,
            fileType: file.type,
            timestamp: new Date().toISOString()
          });

        } else {
          setUploadStatus(prev => ({ ...prev, [file.name]: 'error' }));
          console.error(`Failed to upload ${file.name}:`, result.message);
        }
      } catch (err) {
        setUploadStatus(prev => ({ ...prev, [file.name]: 'error' }));
        console.error(`Error uploading ${file.name}:`, err);
      }
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setSelectedFiles(Array.from(e.dataTransfer.files))
    }
  }

  return (
    <div className="flex h-screen bg-white">
      {/* Left Sidebar */}
      <div className="w-64 border-r border-zinc-200 p-4 flex flex-col">
        <div className="flex items-center gap-3 mb-6">
          <Avatar className="h-12 w-12">
            <AvatarImage src="/dashboard/avatar.jpeg" />
            <AvatarFallback className="bg-zinc-100 text-zinc-800">SS</AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-medium text-zinc-800">Contribution Score</h3>
            <p className="text-sm text-[#3B35C3]">Reward Points | 10</p>
          </div>
        </div>

        <Button variant="outline" className="mb-6 bg-[#F0EFFF] justify-start gap-2 border-[#BDBDBD] border-[0.5px] text-zinc-500 hover:bg-[#E6E5FF] hover:text-zinc-600">
          <Plus size={16} />
          Store
        </Button>
        <nav className="space-y-2 flex-1">
          <Button variant="ghost" className="w-full justify-start gap-2 text-[#3B35C3] bg-[#F0EFFF] hover:bg-[#F0EFFF] hover:text-[#3B35C3]">
            <Home size={16} className="text-[#3B35C3]" />
            Dashboard
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-2 text-[#3B35C3] hover:bg-[#F0EFFF] hover:text-[#3B35C3]">
            <Share2 size={16} className="text-[#3B35C3]" />
            Shared with me
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-2 text-[#3B35C3] hover:bg-[#F0EFFF] hover:text-[#3B35C3]">
            <GitBranch size={16} className="text-[#3B35C3]" />
            Family Tree 
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-2 text-[#3B35C3] hover:bg-[#F0EFFF] hover:text-[#3B35C3]">
            <Clock size={16} className="text-[#3B35C3]" />
            Recent
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-2 text-[#3B35C3] hover:bg-[#F0EFFF] hover:text-[#3B35C3]">
            <Star size={16} className="text-[#3B35C3]" />
            Starred
          </Button>
          
          <div className="border-t border-[#d7d7d7] border-[0.1px] my-4" />
          
          <div className="space-y-2">
            <Button variant="ghost" className="w-full justify-start gap-2 text-[#3B35C3] hover:bg-[#F0EFFF] hover:text-[#3B35C3]">
              <Trash2 size={16} className="text-[#3B35C3]" />
              Trash
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-2 text-[#3B35C3] hover:bg-[#F0EFFF] hover:text-[#3B35C3]">
              <Settings size={16} className="text-[#3B35C3]" />
              Settings
            </Button>
          </div>
        </nav>

        <Card className="mt-auto relative border border-zinc-100 overflow-hidden h-[314px] bg-[#F0EFFF]/[0.53]">
          <div className="absolute bottom-0 right-0 -z-0">
            <img 
              src="/dashboard/familyKick.png" 
              alt="Family illustration" 
              className="h-[314px] w-auto object-cover translate-y-[42px] right-0"
            />
          </div>
          <div className="relative z-10 h-full">
            <CardHeader>
              <CardTitle className="text-sm text-zinc-500">Upgrade Your Account</CardTitle>
              <CardDescription className="text-xs text-zinc-400">
                In order to get advanced features
              </CardDescription>
            </CardHeader>
            <CardContent>
                
              <Button size="sm" className="w-full bg-[#F0EFFF] text-[#3B35C3] hover:bg-[#E6E5FF] hover:text-[#3B35C3] border border-[#DDDDDD] border-[0.5px]">
              <Crown size={16} className="mr-2" />
                Upgrade
              </Button>
            </CardContent>
          </div>
        </Card>
      </div>

      {/* Main Content and Right Sidebar */}
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={80} minSize={30}>
          <div className="flex-1 flex flex-col bg-white">
            <div className="p-4  border-zinc-200">
              <div className="flex gap-4 mb-4">
                <div className="relative flex-1">
                  <Search className="  absolute left-2 top-2.5 h-4 w-4 text-zinc-300" />
                  <Input
                    placeholder="Search your legacy"
                    className="pl-8 bg-white border-zinc-100 focus:ring-zinc-200 focus:border-zinc-200 text-zinc-500 placeholder:text-zinc-300"
                  />
                </div>
              </div>
              
              <div className="flex gap-4">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="default"
                      className="bg-white border-zinc-200 rounded-xl px-4 py-2 text-sm font-normal text-zinc-800 hover:bg-zinc-50"
                    >
                      <FileText className="mr-2 h-4 w-4" />
                      Type
                      <ChevronDown className="ml-2 h-4 w-4" />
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
                      className="bg-white border-zinc-200 rounded-xl px-4 py-2 text-sm font-normal text-zinc-800 hover:bg-zinc-50"
                    >
                      <Users className="mr-2 h-4 w-4" />
                      People
                      <ChevronDown className="ml-2 h-4 w-4" />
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
                      className="bg-white border-zinc-200 rounded-xl px-4 py-2 text-sm font-normal text-zinc-800 hover:bg-zinc-50"
                    >
                      <Folder className="mr-2 h-4 w-4" />
                      Date
                      <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem>Last 7 days</DropdownMenuItem>
                    <DropdownMenuItem>Last 30 days</DropdownMenuItem>
                    <DropdownMenuItem>Last year</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <div className="flex-1 p-4 flex flex-col items-center justify-center text-center">
              <h2 className="text-xl font-semibold mb-2 text-zinc-800">Uh, Oh! Your Legacy is empty</h2>
              <div className="mb-4">
                <img 
                  src="/dashboard/Chest.png" 
                  alt="Empty chest illustration" 
                  className="w-64 h-auto"
                />
              </div>
              
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-2 bg-[#F0EFFF] text-[#3B35C3] hover:bg-[#E6E5FF] hover:text-[#3B35C3]">
                    <Plus size={16} />
                    Add
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Add to Your Legacy</DialogTitle>
                    <DialogDescription>
                      Upload files to preserve your family's memories. These files will be immutable and private to your family.
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label>Upload Type</Label>
                      <div className="flex gap-2">
                        <Button variant="outline" className="flex-1 justify-start gap-2">
                          <FileImage size={16} />
                          Image
                        </Button>
                        <Button variant="outline" className="flex-1 justify-start gap-2">
                          <FileVideo size={16} />
                          Video
                        </Button>
                        <Button variant="outline" className="flex-1 justify-start gap-2">
                          <FileText size={16} />
                          Text
                        </Button>
                      </div>
                    </div>
                    
                    <div 
                      className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors
                        ${dragActive 
                          ? "border-[#3B35C3] bg-[#F0EFFF]" 
                          : "border-zinc-200"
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
                            setSelectedFiles(Array.from(e.target.files))
                          }
                        }}
                      />
                      <Label htmlFor="file-upload" className="cursor-pointer">
                        <Upload className={`w-8 h-8 mx-auto mb-2 ${dragActive ? 'text-[#3B35C3]' : 'text-zinc-400'}`} />
                        <p className={`text-sm ${dragActive ? 'text-[#3B35C3]' : 'text-zinc-600'}`}>
                          {dragActive ? 'Drop files here' : 'Drag and drop files here, or click to select'}
                        </p>
                      </Label>
                    </div>

                    {selectedFiles.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-zinc-800">Selected files:</div>
                        <ScrollArea className="h-[150px] w-full rounded-md border border-zinc-200 p-2">
                          <div className="space-y-2">
                            {selectedFiles.map((file, index) => (
                              <div 
                                key={index} 
                                className="flex items-center justify-between bg-zinc-50 p-2 rounded-lg"
                              >
                                <div className="flex items-center gap-2">
                                  {file.type.startsWith('image/') ? (
                                    <FileImage size={16} className="text-zinc-500" />
                                  ) : file.type.startsWith('video/') ? (
                                    <FileVideo size={16} className="text-zinc-500" />
                                  ) : (
                                    <FileText size={16} className="text-zinc-500" />
                                  )}
                                  <div className="flex flex-col">
                                    <span className="text-sm text-zinc-600 truncate max-w-[200px]">
                                      {file.name}
                                    </span>
                                    <span className="text-xs text-zinc-400">
                                      {(file.size / 1024).toFixed(1)} KB
                                    </span>
                                  </div>
                                  {uploadStatus[file.name] && (
                                    <div className="flex flex-col ml-2">
                                      <span className={`text-xs ${
                                        uploadStatus[file.name] === 'success' ? 'text-green-500' :
                                        uploadStatus[file.name] === 'error' ? 'text-red-500' :
                                        'text-blue-500'
                                      }`}>
                                        {uploadStatus[file.name]}
                                      </span>
                                      {transactions[file.name] && (
                                        <span className="text-xs text-zinc-400">
                                          TX: {transactions[file.name].id.slice(0, 8)}...
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </div>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="h-8 w-8 p-0 text-zinc-500 hover:text-zinc-700"
                                  onClick={() => setSelectedFiles(files => files.filter((_, i) => i !== index))}
                                >
                                  <Trash2 size={16} />
                                </Button>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    )}
                  </div>

                  <DialogFooter className="flex flex-col gap-2">
                    <p className="text-xs text-zinc-500 text-left">
                      By uploading, you acknowledge that these files will be permanently stored and accessible only to your family members.
                    </p>
                    <div className="flex justify-end gap-2">
                      <DialogTrigger asChild>
                        <Button variant="outline">Cancel</Button>
                      </DialogTrigger>
                      <Button 
                        className="bg-[#3B35C3] text-white hover:bg-[#2D2A9C]"
                        onClick={handleUploadToArweave}
                        disabled={isUploading || selectedFiles.length === 0}
                      >
                        {isUploading ? 'Uploading...' : 'Upload to Legacy'}
                      </Button>
                    </div>
                    {error && (
                      <p className="text-xs text-red-500 mt-2">{error}</p>
                    )}
                    {uploadProgress && (
                      <div className="w-full bg-zinc-100 rounded-full h-2 mt-2">
                        <div 
                          className="bg-[#3B35C3] h-2 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress.progress}%` }}
                        />
                      </div>
                    )}
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </ResizablePanel>
        
        <ResizableHandle withHandle className="bg-zinc-100 border-l border-r border-zinc-200" />
        
        <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
          <div className="h-full border-l border-zinc-200 p-4">
            <div className="flex items-center gap-3 mb-6">
              <Avatar>
                <AvatarImage src="/dashboard/avatar.jpeg" />
                <AvatarFallback className="bg-zinc-100 text-zinc-800">SS</AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium text-zinc-800">Hello, Syd</div>
                <div className="text-sm text-zinc-600">Son, 1st Generation</div>
              </div>
            </div>

            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium text-zinc-800">Family members (2)</h3>
                <Button variant="ghost" size="icon" className="text-zinc-800 rounded-full bg-white border border-[#D6D6D6] border-[0.5px]">
                  <Plus size={16} />
                </Button>
              </div>
              <div className="flex gap-2">
                <Avatar>
                  <AvatarImage src="" />
                  <AvatarFallback className="bg-zinc-100 text-zinc-800">FM</AvatarFallback>
                </Avatar>
                <Avatar>
                  <AvatarImage src="" />
                  <AvatarFallback className="bg-zinc-100 text-zinc-800">FM</AvatarFallback>
                </Avatar>
              </div>
            </div>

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

            {/* Chat Interface */}
            <div className="mt-6 space-y-6 flex flex-col gap-4 h-full">
              {/* Chat Messages */}
              <div className="space-y-6">
                <div className="bg-zinc-100 text-black rounded-2xl p-4 text-[13px] w-fit">
                  Ask facts about the family
                </div>
                <div className="bg-[#F0EFFF] rounded-2xl p-4 text-[13px] text-[#3B35C3] w-fit ml-auto">
                  Who posted the first photo?
                </div>
              </div>

              {/* Chat Input */}
              <div className="mt-[150px] mb-0">
                <Input 
                  placeholder="Ask about the family..." 
                  className="
                  border-[#BDBDBD] border-[0.5px]
                  bg-[#F0EFFF]/[0.53] border-none text-zinc-600 placeholder:text-zinc-400 rounded-2xl p-6 min-h-[100px] focus:outline-none text-[13px]"
                />
                
              </div>

              {/* Fish for facts illustration */}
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
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
