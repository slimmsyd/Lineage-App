"use client";

import { Button } from "@/components/ui/button";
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
  GitBranch,
  Crown,
  Menu,
  X,
  Play,
} from "lucide-react";
import { DashboardSidebarProps } from "@/types/user";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import Joyride, { Step, CallBackProps, EVENTS, ACTIONS, LIFECYCLE, STATUS } from 'react-joyride';
import { SupportTicketModal } from "./support-ticket-modal";

import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export function DashboardSidebar({
  activePage = "",
  onNavigate,
  userName = "SS",
  userAvatar = "/dashboard/avatar.jpeg",
  rewardPoints = 0,
}: DashboardSidebarProps) {
  const { data: session } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [runTour, setRunTour] = useState(false);
  const [isSupportModalOpen, setSupportModalOpen] = useState(false);

  useEffect(() => {
    // Check if this is the user's first visit
    const hasSeenTour = localStorage.getItem('hasSeenKinnectedTour');
    if (!hasSeenTour) {
      setRunTour(true);
    }
  }, []);

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status } = data;
    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      localStorage.setItem('hasSeenKinnectedTour', 'true');
    }
  };

  const steps: Step[] = [
    {
      target: '.tour-how-it-works',
      content: 'Welcome to Kinnected! Start here to learn how our platform helps you connect with and preserve your family history.',
      disableBeacon: true,
      placement: 'left',
      floaterProps: {
        disableAnimation: true,
      },
    }
  ];

  const handleNavigation = (page: string) => {
    if (page === "Submit issues") {
      setSupportModalOpen(true);
    } else if (onNavigate) {
      onNavigate(page);
      setIsMobileMenuOpen(false);
    }
  };

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "shared", label: "Shared with me", icon: Share2 },
    { id: "familyTree", label: "Family Tree", icon: GitBranch },
    // { id: "legacyNFT", label: "Legacy NFT", icon: Star },
    { id: "Submit issues", label: "Submit issues", icon: GitBranch },
    // { id: "timeline", label: "Timeline", icon: Clock },
    // { id: "recent", label: "Recent", icon: Clock },
    // { id: "starred", label: "Starred", icon: Star },
  ];

  const bottomNavItems = [
    { id: "trash", label: "Trash", icon: Trash2 },
    { id: "profile", label: "Profile", icon: Settings },
  ];

  return (
    <>
      <SupportTicketModal 
        isOpen={isSupportModalOpen} 
        onClose={() => setSupportModalOpen(false)} 
      />

      {/* <Joyride
        steps={steps}
        run={runTour}
        continuous={true}
        showSkipButton={true}
        showProgress={true}
        styles={{
          options: {
            primaryColor: '#3B35C3',
            textColor: '#27272A',
          },
        }}
        callback={handleJoyrideCallback}
      /> */}

      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        className="md:hidden fixed top-4 left-4 z-50"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        {isMobileMenuOpen ? (
          <X className="h-6 w-6 text-zinc-600" />
        ) : (
          <Menu className="h-6 w-6 text-zinc-600" />
        )}
      </Button>

      {/* Sidebar Content */}
      <div className={`
        fixed md:static inset-0 z-40 bg-white
        transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
        w-64 border-r border-zinc-200 p-4 flex flex-col
      `}>
        <div className="flex items-center gap-3 mb-6">
          <Avatar className="h-12 w-12 border border-black border-[0.5px]">
            <AvatarImage src={userAvatar} />
            <AvatarFallback className="bg-zinc-100 text-zinc-800">
              {userName}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <h3 className="text-sm font-medium text-zinc-800">{userName}</h3>
            <div className="flex items-center gap-1.5">
              <Crown className="h-4 w-4 text-amber-500" />
              <span className="text-sm font-medium text-[#3B35C3]">
                {rewardPoints} Mana
              </span>
            </div>
            <div className="w-full h-1.5 bg-zinc-100 rounded-full mt-1">
              <div 
                className="h-full bg-[#3B35C3] rounded-full transition-all duration-300"
                style={{ width: `${Math.min((rewardPoints / 1000) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* <Button 
          variant="outline" 
          className="mb-6 bg-[#F0EFFF] justify-start gap-2 border-[#BDBDBD] border-[0.5px] text-zinc-500 hover:bg-[#E6E5FF] hover:text-zinc-600"
          onClick={() => handleNavigation('store')}
        >
          <Plus size={16} />
          Store
        </Button> */}

        {/* Beta Feature Dialog */}
        <Dialog>
          <DialogTrigger asChild>
            <Button
              size="sm"
              className="mb-6 bg-[#F0EFFF] justify-start gap-2 border-[#BDBDBD] border-[0.5px] text-[#3B35C3] hover:bg-[#E6E5FF] hover:text-[#3B35C3]"
            >
              <Plus size={16} />
              Store
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="text-zinc-800">Feature Coming Soon!</DialogTitle>
              <DialogDescription className="text-zinc-600">
                This feature will be released soon in beta.
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>

        {/* Navigation Items */}
        <nav className="space-y-1 flex-1">
          {navItems.map((item) => (
            <Button
              key={item.id}
              variant="ghost"
              className={`w-full text-[12px] justify-start gap-2 ${
                activePage === item.id 
                  ? "bg-[#F0EFFF] text-[#3B35C3]" 
                  : "text-[#3B35C3]"
              } hover:bg-[#F0EFFF] hover:text-[#3B35C3]`}
              onClick={() => handleNavigation(item.id)}
            >
              <item.icon size={16} className="text-[#3B35C3]" />
              {item.label}
            </Button>
          ))}

          <div className="border-t border-[#d7d7d7] border-[0.1px] my-4" />

          <div className="space-y-1">
            {bottomNavItems.map((item) => (
              <Button
                key={item.id}
                variant="ghost"
                className={`w-full text-[12px] justify-start gap-2 ${
                  activePage === item.id 
                    ? "bg-[#F0EFFF] text-[#3B35C3]" 
                    : "text-[#3B35C3]"
                } hover:bg-[#F0EFFF] hover:text-[#3B35C3]`}
                onClick={() => handleNavigation(item.id)}
              >
                <item.icon size={16} className="text-[#3B35C3]" />
                {item.label}
              </Button>
            ))}
          </div>
        </nav>

        {/* Upgrade Card */}
        <Card className="mt-auto relative border border-zinc-100 overflow-hidden h-[200px] md:h-[314px] bg-[#F0EFFF]/[0.53]">
          <div className="absolute bottom-0 right-0 -z-0">
            <img
              src="/dashboard/familyKick.png"
              alt="Family illustration"
              className="h-[200px] md:h-[314px] w-auto object-cover translate-y-[42px] right-0"
            />
          </div>
          <div className="relative z-10 h-full">
            <CardHeader>
              <CardTitle className="text-zinc-800 text-sm">
                How Kinnected Works
              </CardTitle>
              <CardDescription className="text-zinc-600 text-xs">
                Watch a quick overview of our platform
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    size="sm"
                    className="w-full bg-[#F0EFFF] text-[#3B35C3] hover:bg-[#E6E5FF] hover:text-[#3B35C3] border border-[#DDDDDD] border-[0.5px] tour-how-it-works"
                  >
                    <Play size={16} className="mr-2" />
                    How it works
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[800px] h-[600px]">
                  <DialogHeader>
                    <DialogTitle className="text-zinc-800">Welcome to Kinnected</DialogTitle>
                    <DialogDescription className="text-zinc-600">
                      Learn how Kinnected helps you connect with and preserve your family history.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="aspect-video mt-4">
                    {/* Replace the src with your actual video URL */}
                    <video 
                      className="w-full h-full rounded-lg"
                      controls
                      poster="/dashboard/familyKick.png"
                    >
                      <source src="/path-to-your-video.mp4" type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </div>
        </Card>
      </div>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-30 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
}
