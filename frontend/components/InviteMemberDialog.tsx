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
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleInvite = async () => {
    if (!email.trim()) return;
    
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
          message: message.trim()
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "Invitation sent!",
          description: "We've sent an invitation email to " + email,
        });
        setIsOpen(false);
        setEmail('');
        setMessage('');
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

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {triggerButton || (
          <Button variant="outline">
            Invite Member
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Invite Family Member</DialogTitle>
          <DialogDescription>
            Send an invitation to join your family workspace. They'll receive an email with instructions to join.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Input
              type="email"
              placeholder="Enter email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full"
            />
          </div>
          <div className="grid gap-2">
            <Textarea
              placeholder="Add a personal message (optional)"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full min-h-[100px]"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={handleInvite}
            disabled={!email.trim() || isLoading}
            className={`w-full ${
              email.trim() && !isLoading
                ? 'bg-[#3B35C3] hover:bg-[#3B35C3]/90'
                : 'bg-gray-300 cursor-not-allowed'
            } text-white transition-colors duration-200`}
          >
            {isLoading ? 'Sending...' : 'Send Invitation'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 