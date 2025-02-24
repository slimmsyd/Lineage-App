import { useState } from 'react';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { CheckCircle2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface AcceptInvitationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  invitation: {
    token: string;
    workspace: {
      id: string;
      name: string;
    };
    inviter: {
      name: string;
      email: string;
    };
  };
  userId: string;
  userEmail: string;
}

export function AcceptInvitationDialog({
  isOpen,
  onClose,
  invitation,
  userId,
  userEmail
}: AcceptInvitationDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [relationship, setRelationship] = useState('');
  const { toast } = useToast();

  const handleAccept = async () => {
    if (!relationship) {
      toast({
        title: "Error",
        description: "Please select your relationship to the inviter",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/invitations/accept/${invitation.token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          email: userEmail,
          relationshipToInviter: relationship
        })
      });

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to accept invitation');
      }

      setShowSuccess(true);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || 'Failed to accept invitation',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setShowSuccess(false);
    onClose();
    // Refresh the page or update the UI as needed
    window.location.reload();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] p-0 bg-gradient-to-b from-white to-gray-50 border-0 overflow-hidden">
        {/* Top Decorative Banner */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 w-full" />

        <div className="flex">
          {/* Left Column - Image */}
          <div className="w-[400px] relative hidden md:block">
            <Image
              src="/dashboard/JoinForAncestors.png"
              alt="Join Family"
              width={400}
              height={400}
              className="object-cover"
              priority
            />
          </div>

          {/* Right Column - Content */}
          <div className="flex-1 p-6">
            {!showSuccess ? (
              <>
                <DialogHeader className="space-y-4">
                  <div className="space-y-2">
                    <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                      Join {invitation.workspace.name}
                    </DialogTitle>
                    <DialogDescription className="text-gray-600 text-base">
                      {invitation.inviter.name} has invited you to join their family workspace
                    </DialogDescription>
                  </div>
                </DialogHeader>

                <div className="mt-6 space-y-6">
                  {/* Input Card */}
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-900">
                        What is your relationship to {invitation.inviter.name}? *
                      </label>
                      <Select value={relationship} onValueChange={setRelationship}>
                        <SelectTrigger className="border-gray-200 bg-gray-50 text-gray-900 h-12">
                          <SelectValue placeholder="Select relationship" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="parent">Parent</SelectItem>
                          <SelectItem value="child">Child</SelectItem>
                          <SelectItem value="sibling">Sibling</SelectItem>
                          <SelectItem value="spouse">Spouse</SelectItem>
                          <SelectItem value="grandparent">Grandparent</SelectItem>
                          <SelectItem value="grandchild">Grandchild</SelectItem>
                          <SelectItem value="aunt-uncle">Aunt/Uncle</SelectItem>
                          <SelectItem value="niece-nephew">Niece/Nephew</SelectItem>
                          <SelectItem value="cousin">Cousin</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Info Card */}
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-100">
                    <h4 className="text-sm font-semibold text-indigo-900 mb-3">
                      What you'll get:
                    </h4>
                    <ul className="space-y-3">
                      {[
                        'Access to family tree visualization',
                        'Ability to add relationships',
                        'Share family memories',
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
                <DialogFooter className="mt-6">
                  <Button
                    onClick={handleAccept}
                    disabled={!relationship || isLoading}
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90 py-6 rounded-xl font-medium text-lg shadow-lg shadow-indigo-200 transition-all hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Joining Workspace...
                      </span>
                    ) : (
                      'Join Workspace'
                    )}
                  </Button>
                </DialogFooter>
              </>
            ) : (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="py-6 text-center space-y-6"
              >
                <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-green-500" />
                </div>
                <div className="space-y-2">
                  <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                    Welcome to the Family!
                  </DialogTitle>
                  <DialogDescription className="text-gray-600 text-base">
                    You've successfully joined {invitation.workspace.name}
                  </DialogDescription>
                </div>
                <Button
                  onClick={handleClose}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90 py-6 rounded-xl font-medium text-lg shadow-lg shadow-indigo-200 transition-all hover:shadow-xl"
                >
                  Go to Dashboard
                </Button>
              </motion.div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 