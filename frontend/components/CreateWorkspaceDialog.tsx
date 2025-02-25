import { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Plus, Users, Loader2, X } from 'lucide-react';
import { useSession } from "next-auth/react";
import { createArDrive } from '@/utils/arweave';
import { motion } from "framer-motion";
import CreateFuture from "@/public/dashboard/CreateFuture.png";
import Image from "next/image";
import Media from '@/app/api/models/Media';
import Workspace from '@/app/api/models/Workspace';

interface CreateWorkspaceDialogProps {
  onWorkspaceCreated: (workspace?: any) => void;
  onClose?: () => void;
  open?: boolean;
  triggerButton?: React.ReactNode;
}

export function CreateWorkspaceDialog({ 
  onWorkspaceCreated,
  onClose,
  open,
  triggerButton 
}: CreateWorkspaceDialogProps) {
  const { data: session, status } = useSession();
  const [workspaceName, setWorkspaceName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUserDetails = async (): Promise<any> => {
    if (!session?.user?.email) {
      throw new Error('No user session found');
    }
    
    try {
      const response = await fetch(`/api/users/email/${encodeURIComponent(session.user.email)}`);
      const data = await response.json();
      
      console.log('API Response:', data);
      
      if (data.success) {
        if (!data.user?._id && data.user?.id) {
          data.user._id = data.user.id;
        }
        return data;
      } else {
        throw new Error(data.error || 'Failed to fetch user details');
      }
    } catch (error) {
      console.error('Error in fetchUserDetails:', error);
      throw new Error('Error fetching user details');
    }
  };

  const handleCreate = async () => {
    if (!workspaceName.trim()) return;
    if (!session?.user?.email) {
      setError('Please sign in to create a workspace');
      return;
    }

    console.log("Creating workspace...");
    setIsLoading(true);
    setError(null);

    try {
      // Get current user's details
      const userData = await fetchUserDetails();
      const userId = userData?.user?._id || userData?.user?.id;
      if (!userId) {
        throw new Error('Failed to get user data - No user ID found');
      }

      // Create ArDrive drive
      const arDriveResponse = await createArDrive(workspaceName);
      console.log('ArDrive Response:', arDriveResponse);

      if (!arDriveResponse?.entityId || !arDriveResponse?.entityName || !arDriveResponse?.metadataTxId) {
        throw new Error('Failed to create ArDrive drive - Missing required fields');
      }

      // Create workspace with the user's ID and ArDrive details
      const response = await fetch('/api/workspaces', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: workspaceName,
          ownerId: userId,
          members: [{
            userId: userId,
            role: 'admin'
          }],
          entityId: arDriveResponse.entityId,
          entityName: arDriveResponse.entityName,
          metadataTxId: arDriveResponse.metadataTxId,
          type: arDriveResponse.type
        }),
      });

      const data = await response.json();
      if (data.success) {
        setWorkspaceName('');
        onWorkspaceCreated?.(data.workspace);
      } else {
        setError(data.error || 'Failed to create workspace');
      }
    } catch (error: any) {
      setError(error.message || 'Error creating workspace');
      console.error('Error creating workspace:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle dialog close
  const handleClose = () => {
    setWorkspaceName('');
    setError(null);
    onClose?.();
  };

  // Disable the dialog trigger if no session
  const isDisabled = status === 'loading' || !session;

  return (
    <Dialog open={open} onOpenChange={(open) => !open && handleClose()}>
      <DialogTrigger asChild disabled={isDisabled}>
        {triggerButton || (
          <Button 
            variant="ghost" 
            size="icon" 
            className={`text-zinc-800 rounded-full bg-white border border-[#D6D6D6] border-[0.5px] ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <Plus size={16} />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] bg-gradient-to-b from-white to-gray-50 border-0 p-0 overflow-hidden">
        {/* Top Decorative Banner */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 w-full" />
        
        {/* Close Button */}
        <button
          onClick={() => handleClose()}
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
                    <Image
                      src={CreateFuture}
                      alt="Create The Future"
                      width={60}
                      height={60}
                      className="w-full h-auto object-contain"
                      priority
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Title & Description */}
            <div className="space-y-2 text-center">
              <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                Create Your Family Space
              </DialogTitle>
              <DialogDescription className="text-gray-600 text-base max-w-sm mx-auto">
                Build your family's digital legacy. Create a space where memories live forever.
              </DialogDescription>
            </div>
          </DialogHeader>

          <div className="mt-8 space-y-6">
            {/* Input Card */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 space-y-4">
              <div className="space-y-4">
                <Label 
                  htmlFor="name" 
                  className="text-sm font-medium text-gray-900"
                >
                  What should we call your family space?
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., The Smith Family Legacy"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  className="border-gray-200 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500 h-12"
                />
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-lg bg-red-50 border border-red-200"
                  >
                    <p className="text-sm text-red-600 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                      {error}
                    </p>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Info Card */}
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-100">
              <h4 className="text-sm font-semibold text-indigo-900 mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                Your workspace includes
              </h4>
              <p className="text-xs text-indigo-600 mb-3 italic">
                Phase 1: Currently focused on family tree creation and management. More features coming soon!
              </p>
              <ul className="space-y-3">
                {[
                  'Family tree visualization',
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

          {/* Action Button */}
          <DialogFooter className="mt-8">
            <Button
              onClick={handleCreate}
              disabled={!workspaceName.trim() || isLoading}
              className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90 py-6 rounded-xl font-medium text-lg shadow-lg shadow-indigo-200 transition-all hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating Your Space...
                </span>
              ) : (
                'Create Family Space'
              )}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
} 