"use client";

import { useEffect, useState } from "react";
import { InvoiceStep, ProposalData } from "./types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, X } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { useSession } from "next-auth/react";
import { signOut, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
// Import our new functions and hooks
import { createInvoice } from "@/lib/invoice/createInvoice";
import { createProposal } from "@/lib/proposal/createProposal";
import { sendEmails } from "@/lib/email/sendEmails";
import { useUserDetails } from "@/hooks/useUserDetails";
import { useProposal } from "@/hooks/useProposal";

// Add this function at the top level
const extractHttpsLink = (text: string) => {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const matches = text.match(urlRegex);
  return matches ? matches[0] : text;
};

export default function Dashboard() {
  const [currentStep, setCurrentStep] = useState<InvoiceStep>(InvoiceStep.CREATE_PROPOSAL);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const { data: session } = useSession();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [proposalLink, setProposalLink] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<any | null>(null);

  // Use our new hooks
  const { userDetails, error: userError } = useUserDetails();
  const { 
    proposalData, 
    setProposalData, 
    addDeliverable, 
    updateDeliverable 
  } = useProposal();

  console.log("Logging the userDetails", userDetails)
  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const data = await createInvoice(message, userDetails);
      if (data.success) {
        await fetch("/api/increment-invoice-count", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: userDetails?.user.email
          })
        });
      }
      setGeneratedLink(data.link);
      setCurrentStep(InvoiceStep.REVIEW_LINK);
    } catch (error) {
      setError(error instanceof Error ? error.message : "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClientSend = async (sendToClient: boolean) => {
    if (sendToClient) {
      setCurrentStep(InvoiceStep.CLIENT_DETAILS);
    } else {
      setIsLoading(true);
      try {
        const cleanResponse = await fetch(`/api/chatBot`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message }),
        });

        const response = await cleanResponse.json();
        const parsedData = JSON.parse(response.message);
        setParsedData(parsedData);

        setProposalData({
          ...proposalData,
          budget: parsedData.budget,
          client_name: parsedData.recipient,
          project_scope: parsedData.description,
          timeline: "4 weeks",
        })

        // Save the proposal
        await fetch("/api/save_proposal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: parsedData.suggestedName,
            scheduled_at: new Date(),
            title: parsedData.suggestedName,
            url: generatedLink,
            userId: userDetails?.user.id,
            email: userDetails?.user.email,
          }),
        });


        if(userDetails?.user.plan === "NONE" || userDetails?.user.plan === "PRO") {
          setCurrentStep(InvoiceStep.CREATE_BUSINESS_PROPOSAL);
        } else {
          setCurrentStep(InvoiceStep.CONFIRMATION);
        }
      } catch (error) {
        setError("Failed to process request");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleAfterInvoiceSend = async () => {
    try {
      await sendEmails({
        clientEmail,
        generatedLink,
        userDetails,
        parsedData,
      });
      setCurrentStep(InvoiceStep.CREATE_BUSINESS_PROPOSAL);
    } catch (error) {
      setError("Failed to send emails");
    }
  };

  const handleProposalSubmit = async () => {
    setIsLoading(true);
    try {
      const data = await createProposal(proposalData, userDetails);
      setProposalLink(data.data.data.pdf_url);
      setCurrentStep(InvoiceStep.CONFIRMATION);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to create proposal");
    } finally {
      setIsLoading(false);
    }
  };


  const renderStepContent = () => {
    switch (currentStep) {
      case InvoiceStep.CREATE_PROPOSAL:
        return (
          <Card className="bg-transparent py-4 border-none">
            <div className="flex flex-col gap-4">
              <div className="relative">
                {isLoading ? (
                  <div className="flex justify-center items-center min-h-[120px]">
                    <Spinner size={80} />
                  </div>
                ) : (
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="bg-transparent border border-neutral-700 text-white rounded-lg p-3 min-h-[120px] resize-none focus:outline-none focus:ring-1 focus:ring-green-600 w-full"
                    placeholder="Describe your invoice details, be sure to include the client, the amount, and the description is as detailed as possible."
                  />
                )}
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={handleSubmit}
                  disabled={isLoading || !message}
                  className="bg-[#38D479]/[0.48] w-[84px] border border-[#38D479] border-[0.5px] h-[30px] hover:bg-[#38D479]/80 rounded-[40px]"
                >
                  <ArrowRight className="h-4 w-4 text-[#38D479]" />
                </Button>
              </div>
            </div>
          </Card>
        );

      case InvoiceStep.REVIEW_LINK:
        return (
          <Card className="bg-transparent border-none py-4">
            <h3 className="text-xl mb-4">Your invoice link is ready!</h3>
            <div className="bg-neutral-800 p-3 rounded-lg mb-4">
              {(() => {
                const cleanLink = (link: string) => link.replace(/[()]/g, "");
                const link = cleanLink(generatedLink);
                const httpsLink = extractHttpsLink(link);

                return httpsLink ? (
                  <a
                    href={httpsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#38D479] break-all hover:underline"
                  >
                    {httpsLink}
                  </a>
                ) : (
                  <span className="text-[#38D479] break-all">{httpsLink}</span>
                );
              })()}
            </div>
            <p className="mb-4">
              Would you like to send this to your client now?
            </p>
            <div className="flex gap-4">
              <Button
                onClick={() => handleClientSend(true)}
                className="bg-[#38D479]/[0.48] text-white border border-[#38D479] border-[0.5px] hover:bg-[#38D479]/80 rounded-[40px]"
              >
                Yes, send now
              </Button>
              <Button
                onClick={() => handleClientSend(false)}
                variant="outline"
                className="border-neutral-700 hover:bg-neutral-800 rounded-[40px]"
              >
                {isLoading ? <Spinner size={20} /> : "I'll send it later"}
              </Button>
            </div>
          </Card>
        );

      case InvoiceStep.CLIENT_DETAILS:
        return (
          <Card className="bg-transparent py-4 border-none">
            <h3 className="text-xl mb-4">Enter client details</h3>
            <input
              type="email"
              value={clientEmail}
              required
              onChange={(e) => setClientEmail(e.target.value)}
              className="bg-transparent border border-neutral-700 text-white rounded-lg p-3 w-full mb-4 focus:outline-none focus:ring-1 focus:ring-green-600"
              placeholder="Client email address"
            />

            <div className="flex gap-4">
              <Button
                onClick={() => {
                  handleAfterInvoiceSend();

                }}
                disabled={!clientEmail}
                className="bg-[#38D479]/[0.48] border text-white border-[#38D479] border-[0.5px] hover:bg-[#38D479]/80 rounded-[40px]"
              >
                Send Invoice
              </Button>
              <Button
                onClick={() => setCurrentStep(InvoiceStep.REVIEW_LINK)}
                className="border-neutral-700 hover:bg-neutral-800 rounded-[40px]"
              >
                Back
              </Button>
            </div>
          </Card>
        );

      case InvoiceStep.CONFIRMATION:
        return (
          <Card className="bg-transparent p-4 border-none">
            <div className="flex flex-col items-start text-left">
              <div className="relative w-full max-w-[300px] mb-6 transition-all duration-700 animate-fade-in">
                <img
                  src="/assets/wizard.png"
                  alt="Wizard with crystal ball"
                  className="rounded-lg opacity-80 hover:opacity-100 transition-opacity duration-300"
                />
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent">
                  <p className="text-neutral-400 text-sm italic">
                    it feels like magic
                  </p>
                </div>
              </div>

              <h3 className="text-xl mb-4">All set! 🎉</h3>
              <p className="text-neutral-400">
                {clientEmail
                  ? `Invoice has been sent to ${clientEmail}`
                  : "Your invoice link has been generated"}
              </p>
              {proposalLink && (
                <Link href={proposalLink}>Link To Your Generated Propsal</Link>
              )}
              <Button
                onClick={() => setCurrentStep(InvoiceStep.CREATE_PROPOSAL)}
                className="mt-6 bg-[#38D479]/[0.48] border text-white border-[#38D479] border-[0.5px] hover:bg-[#38D479]/80 rounded-[40px]"
              >
                Create Another Invoice
              </Button>
            </div>
          </Card>
        );

      case InvoiceStep.CREATE_BUSINESS_PROPOSAL:
        return (
          <Card className="bg-transparent py-4 border-none">
            <h3 className="text-xl mb-4">Create Business Proposal</h3>
            <p className="text-sm text-neutral-400 mb-4">
              Creating proposal for {clientEmail}
            </p>
            <div className="flex flex-col gap-4">
              <input
                type="text"
                value={proposalData.client_name}
                onChange={(e) =>
                  setProposalData({
                    ...proposalData,
                    client_name: e.target.value,
                  })
                }
                className="bg-transparent border border-neutral-700 text-white rounded-lg p-3 focus:outline-none focus:ring-1 focus:ring-green-600"
                placeholder="Client Name"
              />
              <textarea
                value={proposalData.project_scope}
                onChange={(e) =>
                  setProposalData({
                    ...proposalData,
                    project_scope: e.target.value,
                  })
                }
                className="bg-transparent border border-neutral-700 text-white rounded-lg p-3 min-h-[100px] resize-none focus:outline-none focus:ring-1 focus:ring-green-600"
                placeholder="Project Scope"
              />
              <input
                type="text"
                value={proposalData.timeline}
                onChange={(e) =>
                  setProposalData({ ...proposalData, timeline: e.target.value })
                }
                className="bg-transparent border border-neutral-700 text-white rounded-lg p-3 focus:outline-none focus:ring-1 focus:ring-green-600"
                placeholder="Timeline (e.g., '4 weeks')"
              />
              <input
                type="number"
                value={proposalData.budget}
                onChange={(e) =>
                  setProposalData({ ...proposalData, budget: Number(e.target.value) })
                }
                className="bg-transparent border border-neutral-700 text-white rounded-lg p-3 focus:outline-none focus:ring-1 focus:ring-green-600"
                placeholder="Budget"
              />
              <div className="space-y-2">
                <p className="text-sm text-neutral-400">Deliverables</p>
                {proposalData.deliverables.map((deliverable, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      value={deliverable}
                      onChange={(e) => {
                        const newDeliverables = [...proposalData.deliverables];
                        newDeliverables[index] = e.target.value;
                        setProposalData({
                          ...proposalData,
                          deliverables: newDeliverables,
                        });
                      }}
                      className="bg-transparent border border-neutral-700 text-white rounded-lg p-3 flex-1 focus:outline-none focus:ring-1 focus:ring-green-600"
                      placeholder="Deliverable item"
                    />
                    {index === proposalData.deliverables.length - 1 && (
                      <Button
                        onClick={() =>
                          setProposalData({
                            ...proposalData,
                            deliverables: [...proposalData.deliverables, ""],
                          })
                        }
                        className="bg-[#38D479]/[0.48] border border-[#38D479] border-[0.5px] hover:bg-[#38D479]/80 rounded-[40px]"
                      >
                        +
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex gap-4 justify-end mt-4">
                <Button
                  onClick={() => setCurrentStep(InvoiceStep.CONFIRMATION)}
                  variant="outline"
                  className="border-neutral-700 hover:bg-neutral-800 rounded-[40px]"
                >
                  Skip
                </Button>
                <Button
                  onClick={() => setCurrentStep(InvoiceStep.REVIEW_LINK)}
                  className="bg-[#38D479]/[0.48] border border-[#38D479] border-[0.5px] hover:bg-[#38D479]/80 rounded-[40px]"
                >
                  {"Back"}
                </Button>
                <Button
                  onClick={handleProposalSubmit}
                  className="bg-[#38D479]/[0.48] border border-[#38D479] border-[0.5px] hover:bg-[#38D479]/80 rounded-[40px]"
                >
                  {isLoading ? <Spinner size={20} /> : "Generate Proposal"}
                </Button>
              </div>
            </div>
          </Card>
        );
    }
  };

  // Calculate progress percentage based on total steps
  const totalSteps = Object.keys(InvoiceStep).length / 2; // Divide by 2 because enum creates reverse mappings
  const progressPercentage = ((currentStep + 1) / totalSteps) * 100;

  const ErrorPopup = () => {
    if (!error) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
        <div className="bg-neutral-900 border border-red-500/20 rounded-lg p-6 max-w-md w-full mx-4 relative">
          <button
            onClick={() => setError(null)}
            className="absolute top-4 right-4 text-red-500 hover:text-red-400 transition-colors"
          >
            <X size={20} />
          </button>
          <div className="mb-2 text-red-500">Error</div>
          <p className="text-neutral-200">{error}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <ErrorPopup />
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

      {/* Main Content */}
      <div className="ml-16">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-neutral-800 p-4">
          <h1 className="text-xl font-bold">Dashboard</h1>
          {session ? (
            <Button
              onClick={() => signOut()}
              variant="outline"
              className="bg-neutral-800 text-white hover:bg-neutral-700"
            >
              Sign out
            </Button>
          ) : (
            <Button
              onClick={() => signIn("google")}
              variant="outline"
              className="bg-neutral-800 text-white hover:bg-neutral-700"
            >
              Sign up
            </Button>
          )}
        </header>

        {/* Main Dashboard Area */}
        <main className="p-6">
          <div className="max-w-xl mx-auto mt-20">
            <h2 className="text-2xl mb-4">Create an invoice</h2>
            <div className="flex flex-col gap-1">
              <span className="text-neutral-400 text-sm" style={{ display: currentStep === InvoiceStep.CREATE_PROPOSAL ? 'block' : 'none' }}>
                Create an invoice for John for $1,000. This is for a website
                redesign project that includes updating the visual style,
                improving user experience, and implementing responsive design
                across all pages."
              </span>
              <span className="text-neutral-400 text-sm">
                ✨ Try it out - AI will help craft your invoice
              </span>
            </div>
            {renderStepContent()}

            {/* Progress Bar */}
            <div className="mt-8 w-full bg-neutral-800 h-2 rounded-full">
              <div
                className="bg-[#38D479] h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.min(progressPercentage, 100)}%` }}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
