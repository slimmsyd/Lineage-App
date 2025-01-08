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
} from "lucide-react"

export default function Dashboard() {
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

      {/* Main Content */}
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
          <Button size="sm" className="gap-2 bg-[#F0EFFF] text-[#3B35C3] hover:bg-[#E6E5FF] hover:text-[#3B35C3]">
            <Plus size={16} />
            Add
          </Button>
          <div className="mb-4">
            <img 
              src="/dashboard/Chest.png" 
              alt="Empty chest illustration" 
              className="w-64 h-auto"
            />
          </div>
       
        </div>
      </div>

      {/* Right Sidebar */}
      <div className="w-64 border-l border-zinc-200 p-4">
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
            <Button variant="ghost" size="icon" className="text-zinc-800 hover:bg-zinc-50">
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
      </div>
    </div>
  )
}
