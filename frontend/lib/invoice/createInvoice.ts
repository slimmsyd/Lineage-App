import { UserDetails } from "@/app/dashboard/types";

export const createInvoice = async (
  message: string,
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

  if(userDetails?.user.plan === "NONE") {
    throw new Error("You do not have an active subscription. Please update your payment method to continue.");
  }

  if(userDetails?.user.plan === "STANDARD") {
    if(userDetails?.user.invoicesSent >= 100) {
      throw new Error("You have reached your monthly limit. Please upgrade to PRO to continue.");
    }
  }


  const response = await fetch("/api/stripe-agent", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
      stripeKey: userDetails?.user.stripeKey,
    }),
  });

  const data = await response.json();


  if (!data.success) {
    throw new Error(data.details || "Failed to generate payment link");
  }

  return data;
}; 