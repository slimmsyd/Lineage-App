'use client';

import { useState } from 'react';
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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { CheckCircle2, X, Loader2, Mail, Users, Heart } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";
import InviteFamilyImage from "@/public/dashboard/JoinForAncestors.png"; // You'll need to add this asset
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

interface InviteMemberDialogProps {
  workspaceId: string;
  onInviteSent?: (workspaceId: string) => void;
  triggerButton?: React.ReactNode;
}

export function InviteMemberDialog({ 
  workspaceId,
  onInviteSent,
  triggerButton 
}: InviteMemberDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [relationship, setRelationship] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [existingUser, setExistingUser] = useState<any>(null);
  const { toast } = useToast();

  const checkExistingUser = async (email: string) => {
    try {
      const response = await fetch(`/api/users/email/${encodeURIComponent(email)}`);
      const data = await response.json();
      if (data.success && data.user) {
        setExistingUser(data.user);
      } else {
        setExistingUser(null);
      }
    } catch (error) {
      console.error('Error checking user:', error);
      setExistingUser(null);
    }
  };

  const handleEmailChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newEmail = e.target.value;
    setEmail(newEmail);
    if (newEmail && newEmail.includes('@')) {
      await checkExistingUser(newEmail);
    }
  };

  const handleDirectAdd = async () => {
    if (!email.trim() || !relationship || !existingUser) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Create an invitation record
      const inviteResponse = await fetch('/api/workspaces/invite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          workspaceId,
          email: email.trim(),
          message: `You've been invited to join as a ${relationship}`,
          relationship
        }),
      });

      const inviteData = await inviteResponse.json();
      
      if (!inviteData.success) {
        throw new Error(inviteData.error || 'Failed to create invitation');
      }

      setShowSuccess(true);
      onInviteSent?.(workspaceId);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || 'Failed to send invitation',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInvite = async () => {
    if (!email.trim() || !relationship) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/workspaces/invite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          workspaceId,
          email: email.trim(),
          message: message.trim(),
          relationship
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setShowSuccess(true);
        onInviteSent?.(workspaceId);
      } else {
        throw new Error(data.error || 'Failed to send invitation');
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || 'Failed to send invitation',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setShowSuccess(false);
    setEmail('');
    setMessage('');
    setRelationship('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {triggerButton || (
          <Button variant="outline">
            Invite Member
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[900px] p-0 bg-gradient-to-b from-white to-gray-50 border-0 overflow-hidden">
        {/* Top Decorative Banner */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 w-full" />
        
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute right-4 top-4 p-2 rounded-full hover:bg-gray-100 transition-colors z-50 sticky"
        >
          <X className="h-4 w-4 text-gray-500" />
        </button>

        <div className="flex">
          {/* Left Column - Image */}
          <div className="w-[400px] relative hidden md:block">
            <Image
              src={InviteFamilyImage}
              alt="Invite Family"
              fill
              className="relative z-10 object-cover"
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
                      {existingUser ? 'Add Existing Family Member' : 'Invite Family Member'}
                    </DialogTitle>
                    <DialogDescription className="text-gray-600 text-base">
                      {existingUser
                        ? `Add ${existingUser.name || email} to your family workspace`
                        : 'Grow your family tree by inviting members to join your digital legacy space.'}
                    </DialogDescription>
                  </div>
                </DialogHeader>

                <div className="mt-6 space-y-6">
                  {/* Input Card */}
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 space-y-4">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-900">
                          Relationship *
                        </label>
                        <Select 
                          onValueChange={setRelationship}
                          value={relationship}
                        >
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

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-900">
                          Email Address *
                        </label>
                        <Input
                          type="email"
                          placeholder="family.member@example.com"
                          value={email}
                          onChange={handleEmailChange}
                          className={cn(
                            "border-gray-200 bg-gray-50 text-gray-900 h-12",
                            existingUser && "border-green-200 bg-green-50"
                          )}
                        />
                        {existingUser && (
                          <div className="flex items-center gap-2 text-sm text-green-600 mt-1">
                            <CheckCircle2 className="h-4 w-4" />
                            Existing member found
                          </div>
                        )}
                      </div>

                      {!existingUser && (
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-gray-900">
                            Personal Message
                          </label>
                          <Textarea
                            placeholder="Add a warm welcome message..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="border-gray-200 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500 min-h-[100px]"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Info Card */}
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-100">
                    <h4 className="text-sm font-semibold text-indigo-900 mb-3">
                      What they'll get:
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
                    onClick={handleInvite}
                    disabled={!email.trim() || !relationship || isLoading}
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90 py-6 rounded-xl font-medium text-lg shadow-lg shadow-indigo-200 transition-all hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        {existingUser ? 'Adding Member...' : 'Sending Invitation...'}
                      </span>
                    ) : (
                      existingUser ? 'Send Join Request' : 'Send Invitation'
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
                    {existingUser ? 'Join Request Sent!' : 'Invitation Sent!'}
                  </DialogTitle>
                  <DialogDescription className="text-gray-600 text-base">
                    {existingUser 
                      ? `A join request has been sent to ${existingUser.name || email}. They'll see it in their pending requests.`
                      : `We've sent an invitation email to ${email}`}
                  </DialogDescription>
                </div>
                <Button
                  onClick={handleClose}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90 py-6 rounded-xl font-medium text-lg shadow-lg shadow-indigo-200 transition-all hover:shadow-xl"
                >
                  Done
                </Button>
              </motion.div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 