"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { format, set } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ConfirmPopup } from "@/components/ui/confirm-popup";

interface SavedProposal {
  id: string;
  name: string;
  message?: string;
  prospalLink: {
    url: string;
    id: string;
  };
  scheduledAt: Date;
  scheduledFor?: Date;
  linkId: string;
}

interface UserDetails {
  id: string;
  email: string;
  name: string;
  image: string;
  username: string;
  stripeKey: string;
  invoicesSent: number;
  paymentIntentId: string;
  exists: boolean;
  message: string;
  user: {
    paymentIntentId: string;
    stripeKey: string;
    id: string;
    email: string;
    name: string;
    image: string;
    username: string;
    invoicesSent: number;
  };
}

export default function SavedProposals() {
  const [isLoading, setIsLoading] = useState(false);
  const [proposals, setProposals] = useState<SavedProposal[]>([]);
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
  const [clientEmail, setClientEmail] = useState<string | null>(null);
  const { data: session } = useSession();
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [selectedProposal, setSelectedProposal] =
    useState<SavedProposal | null>(null);
  const [scheduledDate, setScheduledDate] = useState<Date | undefined>(
    new Date()
  );
  const [scheduledTime, setScheduledTime] = useState("12:00");
  const [isSendDialogOpen, setIsSendDialogOpen] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [selectedProposalID, setSelectedProposalID] = useState<string | null>(null);
  const [proposalToDelete, setProposalToDelete] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectingProposalID = (proposal: SavedProposal) => { 

    
    setSelectedProposal(proposal);
    setSelectedProposalID(proposal.id);
    setIsSendDialogOpen(true);

  }

  useEffect(() => {
    if (session) {
      fetchUserDetails();
    }
  }, [session]);

  useEffect(() => {
    if (userDetails) {
      fetchSavedProposals();
    }
  }, [userDetails]);

  const fetchUserDetails = async () => {
    // console.log("Logging Session Email", session?.user?.email);
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/fetchUserDetails?email=${session?.user?.email}`
      );
      if (response.ok) {
        const data = await response.json();
        setUserDetails(data);
      } else {
        console.error("Failed to fetch user details");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSavedProposals = async () => {
    console.log("Fetching saved proposals"); 
    try {
      if (!userDetails?.user?.email) {
        console.log("No email available:", userDetails);
        return;
      }

      console.log("Fetching saved proposals for email:", userDetails.user.email);

      setIsLoading(true);
      const response = await fetch(
        `/api/fetchSavedProposals?email=${encodeURIComponent(
          userDetails.user.email
        )}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("Response:", response);
      if (response.ok) {

        const data = await response.json();
        console.log("Saved Proposals", data)
        // console.log("Saved Proposals", data)
        setProposals(data);
      }
    } catch (error) {
      console.error("Error fetching saved proposals:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteClick = (proposalId: string) => {
    setProposalToDelete(proposalId);
  };

  const handleConfirmDelete = async () => {
    if (!proposalToDelete) return;


    setIsLoading(true);
    try {
      const response = await fetch(`/api/deleteSavedProposal?id=${proposalToDelete}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
   
      });

      if (response.ok) {
        // Refresh the proposals list
        fetchSavedProposals();
      } else {
        setError("Failed to delete proposal");
      }
    } catch (error) {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
      setProposalToDelete(null);
    }
  };

  const handleClientSend = async (proposal: SavedProposal) => {
    setSendingEmail(true);

    console.log("Sending email to client", clientEmail);
    console.log("Sending email to admin", userDetails?.user.email);
    console.log("Sending proposal", selectedProposalID);


    try {
      const adminEmailResponse = await fetch("/api/sendEmail", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          to: userDetails?.user.email,
          subject: `Payment Link For ${proposal.name}`,
          content: `
          Email: ${userDetails?.user.email}
          Payment Link: ${proposal.prospalLink.url}
          `,
          isClientEmail: false,
        }),
      });

      const clientEmailResponse = await fetch("/api/sendEmail", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          to: clientEmail,
          subject: `Proposal Link From ${userDetails?.user.name}`,
          content: proposal.prospalLink.url,
          isClientEmail: true,
          from: userDetails?.user.email,
        }),
      });

      if (adminEmailResponse.ok && clientEmailResponse.ok) {
        alert("Email sent successfully");
        setIsSendDialogOpen(false);
        setClientEmail("");

        try {
          await handleDeleteClick(proposal.id);
        } catch (error) {
          console.error("Error deleting proposal:", error);
        }

      } else {
        alert("Failed to send email");
      }
    } catch (error) {
      console.error("Failed to send email:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setSendingEmail(false);
    }
  };

  const handleSchedule = (proposal: SavedProposal) => {
    setSelectedProposal(proposal);
    setIsScheduleOpen(true);
  };

  const handleScheduleSubmit = async () => {
    console.log("Logging before the joint date")
    console.log("Scheduled Date", scheduledDate);
    console.log("Selected Proposal", selectedProposal);
    console.log("Client Email", clientEmail);

    if (!scheduledDate || !selectedProposal || !clientEmail) return;

    console.log("Scheduled Date", scheduledDate);
    console.log("Selected Proposal", selectedProposal);
    console.log("Client Email", clientEmail);

    const [hours, minutes] = scheduledTime.split(':');
    const scheduledDateTime = new Date(scheduledDate);
    scheduledDateTime.setHours(parseInt(hours), parseInt(minutes));

    try {
      // Schedule the email
      const response = await fetch('/api/scheduleEmail', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          proposalId: selectedProposal.id,
          clientEmail,
          scheduledFor: scheduledDateTime,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to schedule email');
      }

      // Update the proposal in your state
      setProposals(
        proposals.map((proposal) =>
          proposal.id === selectedProposal.id
            ? { ...proposal, scheduledFor: scheduledDateTime }
            : proposal
        )
      );

      setIsScheduleOpen(false);
      setSelectedProposal(null);
      setClientEmail(null);
    } catch (error) {
      console.error('Error scheduling proposal:', error);
      // Handle error (show error message to user)
    }
  };

  const timeSlots = Array.from({ length: 48 }, (_, i) => {
    const hour = Math.floor(i / 2);
    const minute = i % 2 === 0 ? "00" : "30";
    return `${hour.toString().padStart(2, "0")}:${minute}`;
  });

  return (
    <div className="p-6 max-w-xl m-auto">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-8 md:w-16 border-r border-neutral-800">
        <div className="flex flex-col justify-center items-center gap-4 py-4 h-full">
          <Link href="/dashboard">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="28"
              height="28"
              viewBox="0 0 28 28"
            >
              <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M6.841 21.4l9.659 2.587a2.75 2.75 0 003.368-1.945l3.236-12.074A2.75 2.75 0 0021.16 6.6L11.5 4.013a2.75 2.75 0 00-3.368 1.944L4.897 18.032A2.75 2.75 0 006.841 21.4zm4.604-13.461a.75.75 0 01.292.019l-.001.002L18.98 9.9a.749.749 0 01-.088 1.478.75.75 0 01-.299-.03l-7.245-1.94a.75.75 0 01.097-1.47zm-1.106 3.245a.75.75 0 01.557-.086l7.244 1.94a.75.75 0 01-.388 1.45l-7.245-1.942a.75.75 0 01-.168-1.362zm-.854 3.128a.75.75 0 00.181 1.374l4.83 1.294a.75.75 0 10.388-1.449l-4.83-1.294a.75.75 0 00-.569.075z"
                fill="#eee"
              ></path>
            </svg>
          </Link>
          <Link href="/dashboard/saved-proposals">👤</Link>
          <Link
            href="/settings"
            className="p-2 hover:bg-neutral-800 rounded-md"
          >
            🌐
          </Link>
        </div>
      </div>
      <h2 className="text-2xl ml-16 mb-6">Saved Proposals</h2>
      <div className="grid gap-4 ml-16">
        {isLoading ? (
          <Spinner />
        ) : (
          proposals.map((proposal: any) => (
            <Card key={proposal.id} className="bg-neutral-900 p-6">
              <div className="flex justify-between items-start gap-6">
                <div className="space-y-3">
                  <div>
                    <p className="text-lg font-medium">{proposal.name}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-neutral-400 text-sm">
                      Created {proposal.createdAt ? new Date(proposal.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long', 
                        day: 'numeric',
                        hour: 'numeric',
                        minute: 'numeric'
                      }) : ""}
                    </p>
                    {proposal.scheduledFor && (
                      <p className="text-[#38D479] text-sm">
                        Scheduled for{" "}
                        {new Date(proposal.scheduledFor).toLocaleString()}
                      </p>
                    )}
                  </div>
                  <p className="text-base">{proposal.message}</p>
                  <p className="text-[#38D479] text-sm break-all">
                    {proposal.url}
                  </p>

                  <Button
                    onClick={() => handleDeleteClick(proposal.id)}
                    variant="outline"
                    className="text-red-500 border-red-500/50 hover:bg-red-500/10 rounded-[40px]"
                  >
                    Delete
                  </Button>
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={() => selectingProposalID(proposal)}
                    className="bg-[#38D479]/[0.48] border border-[#38D479] border-[0.5px] hover:bg-[#38D479]/80 rounded-[40px]"
                  >
                    Send Now
                  </Button>
                  <Button
                    onClick={() => handleSchedule(proposal)}
                    variant="outline"
                    className="border-neutral-700 hover:bg-neutral-800 rounded-[40px]"
                  >
                    Schedule
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <Dialog open={isScheduleOpen} onOpenChange={setIsScheduleOpen}>
        <DialogContent className="bg-neutral-900 border border-neutral-800">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              Schedule Proposal
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm text-neutral-400">Client Email</label>
              <input
                type="email"
                value={clientEmail || ''}
                onChange={(e) => setClientEmail(e.target.value)}
                className="w-full p-2 rounded-md bg-neutral-800 border border-neutral-700 focus:outline-none focus:ring-2 focus:ring-[#38D479] focus:border-transparent"
                placeholder="client@example.com"
                required
              />
            </div>

            <Calendar
              mode="single"
              selected={scheduledDate}
              onSelect={setScheduledDate}
              className="rounded-md border border-neutral-800"
            />
            <div className="space-y-2">
              <label className="text-sm text-neutral-400">Select Time</label>
              <Select value={scheduledTime} onValueChange={setScheduledTime}>
                <SelectTrigger className="w-full bg-neutral-800 border-neutral-700">
                  <SelectValue placeholder="Select time" />
                </SelectTrigger>
                <SelectContent className="bg-neutral-800 border-neutral-700">
                  {timeSlots.map((time) => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setIsScheduleOpen(false)}
                className="border-neutral-700 hover:bg-neutral-800 rounded-[40px]"
              >
                Cancel
              </Button>
              <Button
                onClick={handleScheduleSubmit}
                disabled={!clientEmail}
                className="bg-[#38D479]/[0.48] border border-[#38D479] border-[0.5px] hover:bg-[#38D479]/80 rounded-[40px]"
              >
                Schedule
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isSendDialogOpen} onOpenChange={setIsSendDialogOpen}>
        <DialogContent className="bg-neutral-900 border border-neutral-800">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              Send Proposal
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm text-neutral-400">Client Email</label>
              <input
                type="email"
                value={clientEmail || ""}
                required
                onChange={(e) => setClientEmail(e.target.value)}
                className="w-full p-2 rounded-md bg-neutral-800 border border-neutral-700"
                placeholder="Enter client email"
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setIsSendDialogOpen(false)}
                className="border-neutral-700 hover:bg-neutral-800 rounded-[40px]"
              >
                Cancel
              </Button>
              <Button
                onClick={() => handleClientSend(selectedProposal!)}
                disabled={!clientEmail || sendingEmail}
                className="bg-[#38D479]/[0.48] border border-[#38D479] border-[0.5px] hover:bg-[#38D479]/80 rounded-[40px]"
              >
                {sendingEmail ? "Sending..." : "Send"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {proposalToDelete && (
        <ConfirmPopup
          title="Delete Proposal"
          message="Are you sure you want to delete this proposal? This action cannot be undone."
          onConfirm={handleConfirmDelete}
          onCancel={() => setProposalToDelete(null)}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}
