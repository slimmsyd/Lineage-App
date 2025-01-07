import { ProposalData } from "@/app/dashboard/types";
import { UserDetails } from "@/app/dashboard/types";

export const createProposal = async (
  proposalData: ProposalData,
  userDetails: UserDetails | null
) => {
  if (!userDetails) {
    throw new Error("No user details found");
  }

  if (!userDetails?.user.subscriptionId) {
    throw new Error("You do not have an active subscription. Please update your payment method to continue.");
  }

  if (userDetails?.user.subscriptionStatus === "canceled") {
    throw new Error("Your subscription has been canceled. Please update your payment method to continue.");
  }

  const response = await fetch("/api/create_proposal", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...proposalData,
      budget: proposalData.budget,
    }),
  });

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.error || "Failed to create proposal");
  }

  return data;
}; 