"use client";

import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Spinner } from "@/components/ui/spinner";
import { signOut, signIn } from "next-auth/react";
import { X } from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import {CheckoutButton} from "@/components/checkout-button";
import { UserDetails } from "@/app/dashboard/types";
import { Popup } from "@/components/ui/popup";
import { PLANS, PlanType } from "@/lib/constants/plans";




// Add this array at the top of your file, outside the component
const PROFILE_EMOJIS = [
  '👤', '👩', '👨', '🦊', '🐱', '🐰', '🐼', '🐨', '🐯', '🦁', 
  '🐮', '🐷', '🐸', '🐙', '🦄', '🐝', '🦋', '🐺', '🐵', '🐶'
];


export default function Settings() {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [stripeKey, setStripeKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  //We want to fetch user deatils 
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showPopup, setShowPopup] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);



  useEffect(() => {
    fetchUserDetails();
  }, []);

  

  const addUser = async () => {
    if (!session?.user?.email) {
      setShowPopup({
        type: 'error',
        message: 'Please sign in first to create an account'
      });
      return;
    }

    try {
      setIsLoading(true);
      const response = await fetch(`/api/addUser`, {
        method: 'POST',
      body: JSON.stringify({
        email: session?.user?.email,
        name: session?.user?.name,
        image: session?.user?.image,
        }),
      });
      const data = await response.json();
      
      if (response.ok) {
        setShowPopup({
          type: 'success',
          message: 'Account created successfully! Welcome aboard! 🚀'
        });
        // Refresh user details
        await fetchUserDetails();
      } else {
        setShowPopup({
          type: 'error',
          message: data.error || 'Failed to create account'
        });
      }
    } catch (error) {
      setShowPopup({
        type: 'error',
        message: 'An unexpected error occurred'
      });
    } finally {
      setIsLoading(false);
    }
  }


  const deleteUser = async () => {
    if (!session?.user?.email) {
      setShowPopup({
        type: 'error',
        message: 'Please sign in first to perform this action'
      });
      return;
    }

    if(userDetails?.user.subscriptionStatus === "active") {
      setShowPopup({
        type: 'error',
        message: 'You cannot delete your account while you have an active subscription'
      });
      return;
    }else if (userDetails?.user.subscriptionStatus === "canceling") {
      setShowPopup({
        type: 'error',
        message: 'You cannot delete your account while your subscription is canceling'
      });
      return;
    }
 
    setIsLoading(true);
    try {
      const response = await fetch(`/api/deleteAccount`, {
        method: 'DELETE',
        body: JSON.stringify({
          email: session?.user?.email,
        }),
      });
      const data = await response.json();
      console.log(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  const fetchUserDetails = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/fetchUserDetails?email=${session?.user?.email}`);
      if (response.ok) {
        const data = await response.json();
        console.log("Full user details:", data);
        setUserDetails(data);
        if(data.user.stripeKey) {
          setStripeKey(data.user.stripeKey);
        }
      } else {
        console.error('Failed to fetch user details');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };
  // Mock usage data - replace with actual API call
  //Build a function that cacluatse percentage based on invoices sent 
  const calculatePercentageUsed = (sent: number, limit: number) => {
    return Math.min(Math.round((sent / limit) * 100), 100);
  };
  const usage = userDetails?.user ? {
    invoicesSent: userDetails.user.invoicesSent || 0,
    monthlyLimit: userDetails.user.plan === "PRO" ? "Unlimted" : 100,
    percentageUsed: calculatePercentageUsed(userDetails.user.invoicesSent || 0, 100),
  } : {
    invoicesSent: 0,
    monthlyLimit: 100, 
    percentageUsed: 0
  };

  useEffect(() => {
    if (session) {
      fetchUserDetails();
    }
  }, [session]);
  useEffect(() => {
    console.log("Logging the user details", userDetails)
  }, [userDetails]);

  // Generate a random emoji that stays consistent during component lifecycle
  const randomEmoji = useMemo(() => {
    const randomIndex = Math.floor(Math.random() * PROFILE_EMOJIS.length);
    return PROFILE_EMOJIS[randomIndex];
  }, []);

  const handleCancelSubscription = async () => {
    setIsLoading(true);
    try {
      if (!userDetails?.user.subscriptionId) {
        setError('No active subscription found');
        return;
      }

      const response = await fetch('/api/cancel-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: session?.user?.email,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Subscription cancelled successfully');
        // Refresh user details to update the UI
        await fetchUserDetails();
      } else {
        setError(data.error || 'Failed to cancel subscription');
      }
    } catch (error) {
      console.error(error);
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStripeKey = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/addKey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stripe_key: stripeKey, userEmail: session?.user?.email }),
      });

      const data = await response.json();
      
      if (response.ok) {
        setError(null);
        setSuccess('Stripe key updated successfully');
        // Auto-hide success message after 3 seconds
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setSuccess(null);
        setError('Failed to update Stripe key');
      }
    } catch (error) {
      setSuccess(null);
      setError('An unexpected error occurred while updating the key');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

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

  const SuccessPopup = () => {
    if (!success) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
        <div className="bg-neutral-900 border border-[#38D479]/20 rounded-lg p-6 max-w-md w-full mx-4 relative">
          <button
            onClick={() => setSuccess(null)}
            className="absolute top-4 right-4 text-[#38D479] hover:text-[#38D479]/80 transition-colors"
          >
            <X size={20} />
          </button>
          <div className="mb-2 text-[#38D479]">Success</div>
          <p className="text-neutral-200">{success}</p>
        </div>
      </div>
    );
  };

  const handleSubscribe = async (planType: 'STANDARD' | 'PRO') => {
    try {
      if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
        throw new Error('Stripe publishable key is not configured');
      }

      setIsLoading(true);

      if(userDetails?.user.subscriptionStatus === "active") {
        window.alert("You already have an active subscription");
        return;
      }

      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: userDetails?.user?.id,
          email: session?.user?.email,
          planType: planType,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      // Redirect to the Stripe Checkout URL
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      console.error('Error:', error);
      setError(error instanceof Error ? error.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  // Initialize Stripe only if the publishable key is available
  const stripePromise = useMemo(() => {
    if (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
      return loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);
    }
    return null;
  }, []);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const sessionId = searchParams.get('session_id');
    const success = searchParams.get('success');
    
    if (success === 'true' && sessionId && session?.user?.email) {
      fetch(`/api/subscription-success?session_id=${sessionId}&email=${session.user.email}`)
        .then(response => response.json())
        .then(data => {
          if (data.success) {
            setSuccess('Subscription activated successfully!');
          }
        })
        .catch(error => {
          console.error('Error:', error);
          setError('Failed to activate subscription');
        });
    }
  }, [session?.user?.email]);

  const handleResumeSubscription = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/resume-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: session?.user?.email,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Subscription resumed successfully');
        await fetchUserDetails();
      } else {
        setError(data.error || 'Failed to resume subscription');
      }
    } catch (error) {
      console.error(error);
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const currentPlan = userDetails?.user?.plan || 'NONE';
  console.log("Current plan details:", {
    plan: currentPlan,
    userDetails: userDetails?.user?.plan,
    planName: PLANS[currentPlan as PlanType]?.name
  });

  const handleDowngradeSubscription = async () => {
    // First confirm with the user
    const subscriptionEndDate = userDetails?.user?.subscriptionEndDate;
    const formattedDate = subscriptionEndDate 
      ? new Date(subscriptionEndDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })
      : 'the end of your billing period';

    const confirmed = window.confirm(
      `Your PRO plan benefits will continue until ${formattedDate}. After that, your subscription will automatically switch to the Standard plan. Would you like to proceed with the downgrade?`
    );

    if (!confirmed) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/downgrade-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: session?.user?.email,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(`Subscription will be downgraded to Standard on ${formattedDate}`);
        await fetchUserDetails();
      } else {
        setError(data.error || 'Failed to downgrade subscription');
      }
    } catch (error) {
      console.error(error);
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {showPopup && (
        <Popup
          type={showPopup.type}
          message={showPopup.message}
          onClose={() => setShowPopup(null)}
        />
      )}
      <ErrorPopup />
      <SuccessPopup />
      {/* Main Content */}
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
      <div className="ml-16"> {/* Same margin as dashboard for sidebar */}
        {/* Header */}
        <header className="flex items-center justify-between border-b border-neutral-800 p-4">
          <h1 className="text-xl font-bold">Settings</h1>
        </header>

        {/* Settings Content */}
        <main className="p-6">
          <div className="max-w-xl mx-auto">
            {/* Account Section */}
            <section className="mb-8">
              <h2 className="text-2xl mb-4">Account</h2>    
              <Card className="bg-neutral-900 p-6 border-neutral-800">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full bg-neutral-800 flex items-center justify-center">
                    {session?.user?.image ? (
                                          <span className="text-2xl">{randomEmoji}</span>

                    ) : (
                      <span className="text-2xl">{randomEmoji}</span>
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{session?.user?.name || "User Name"}</p>
                    <p className="text-neutral-400">{session?.user?.email || "email@example.com"}</p>
                  </div>
                </div>
                
                {/* New Stripe Key Input Section */}
                <div className="mt-6 border-t border-neutral-800 pt-6">
                  <label htmlFor="stripeKey" className="block text-sm font-medium mb-2">
                    Stripe Secret Key
                  </label>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    handleUpdateStripeKey();
                  }} className="relative">

                    {isLoading ? (
                      <Spinner />
                    ) : (

                  
                    <input
                      type={showKey ? "text" : "password"}
                      id="stripeKey"
                      value={stripeKey}
                      onChange={(e) => setStripeKey(e.target.value)}
                      className="w-full bg-neutral-800 border border-neutral-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-[#38D479] focus:border-transparent"
                      placeholder="sk_live_..."
                    />
                    )}

                    <div className="flex items-center gap-2 mt-4 justify-center  flex-row">

                    <button
                      type="button"
                      onClick={() => setShowKey(!showKey)}
                      className="relative text-neutral-400 hover:text-white"
                    >
                      {showKey ? "Hide" : "Show"}
                    </button>
                    {stripeKey && (
                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          disabled={isLoading}
                          className="bg-[#38D479]/[0.48] border border-[#38D479] border-[0.5px] hover:bg-[#38D479]/80 rounded-[40px]"
                        >
                          {isLoading ? <Spinner size={16} /> : "Update Key"}
                        </Button>
                      </div>  
                    )}
                    </div>
              
                  </form>
                  <p className="text-sm text-neutral-500 mt-2">
                    ⚠️ Your key is not exposed to the frontend. Nor exposed to the backend.
                  </p>
                </div>
              </Card>
            </section>

            {/* Usage Section */}
            <section className="mb-8">
              <h2 className="text-2xl mb-4">Usage</h2>
              <Card className="bg-neutral-900 p-6 border-neutral-800">
                <div className="mb-4">
                  <div className="flex justify-between mb-2">
                    <span>Monthly Usage</span>
                    <span>{isLoading ? "..." : userDetails?.exists ? usage.invoicesSent : 0}/{usage.monthlyLimit} invoices</span>
                  </div>
                  <div className="w-full bg-neutral-800 h-2 rounded-full">
                    <div 
                      className="bg-[#38D479] h-full rounded-full transition-all duration-300"
                      style={{ width: `${userDetails?.exists ? usage.percentageUsed : 0}%` }}
                    />
                  </div>
                </div>
              </Card>
            </section>

            {/* Subscription Section */}
            <section className="mb-8">
              <h2 className="text-2xl mb-4">Subscription</h2>
              <Card className="bg-neutral-900 p-6 border-neutral-800">
                <div className="flex flex-col gap-6">
                  {/* Plan Details */}
                  <div>
                    <p className="font-medium text-lg mb-2">Current Plan</p>
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 md:gap-4">
                      <div className="w-full md:w-auto">
                        <p className="text-2xl font-semibold text-white mb-4">
                          {currentPlan === 'NONE' 
                            ? 'Free Plan' 
                            : PLANS[currentPlan as PlanType]?.name}
                        </p>
                        <ul className="space-y-2 text-sm text-neutral-400">
                          {PLANS[currentPlan as PlanType]?.features?.map((feature, index) => (
                            <li key={index} className="flex items-center gap-2">
                              <span className="text-[#38D479]">✓</span> {feature}
                            </li>
                          )) || <li></li>}
                        </ul>
                      </div>

                      {/* Subscription Actions */}
                      {userDetails?.exists && (
                        <div className="flex flex-col items-center md:items-end gap-3 w-full md:w-auto">
                          {userDetails?.user.subscriptionStatus === 'canceled' || !userDetails?.user.subscriptionStatus ? (
                            // Show both plan options when no active subscription
                            <div className="flex flex-col gap-3 w-full">
                              <CheckoutButton 
                                userId={userDetails?.user.id} 
                                email={userDetails?.user.email} 
                                planType={'STANDARD'} 
                              />
                              <CheckoutButton 
                                userId={userDetails?.user.id} 
                                email={userDetails?.user.email} 
                                planType={'PRO'} 
                              />
                            </div>
                          ) : userDetails?.user.subscriptionStatus === 'downgrading' ? (
                            <Button
                              variant="outline" 
                              onClick={handleResumeSubscription}
                              disabled={isLoading}
                              className="w-full md:w-auto text-[#38D479] border-[#38D479]/50 hover:bg-[#38D479]/10 rounded-[40px] px-6"
                            >
                              Renew PRO
                            </Button>
                          ) : userDetails?.user.plan === 'PRO' ? (
                            <Button
                              variant="outline"
                              onClick={handleDowngradeSubscription}
                              disabled={isLoading}
                              className="w-full md:w-auto text-neutral-400 border-neutral-400 hover:bg-neutral-800 rounded-[40px] px-6"
                            >
                              Downgrade to Standard
                            </Button>
                          ) : userDetails?.user.plan === 'STANDARD' ? (
                            <div className="w-full md:w-auto">
                              <CheckoutButton 
                                userId={userDetails?.user.id} 
                                email={userDetails?.user.email} 
                                planType={'PRO'} 
                              />
                            </div>
                          ) : null}
                          
                          {(userDetails?.user.subscriptionStatus === 'active' || 
                            userDetails?.user.subscriptionStatus === 'downgrading') && (
                            <Button
                              variant="ghost"
                              onClick={handleCancelSubscription}
                              disabled={isLoading}
                              className="w-full md:w-auto text-red-500 hover:text-red-400 hover:bg-red-500/10 text-sm font-normal"
                            >
                              Cancel Subscription
                            </Button>
                          )}
                          
                          {/* Subscription Status Message */}
                          <p className="text-sm text-neutral-500 text-center md:text-right md:max-w-[250px]">
                            {userDetails?.user.subscriptionStatus === "active" 
                              ? userDetails?.user.plan === 'PRO'
                                ? "You can downgrade your subscription at any time. Changes will take effect at the end of your billing period."
                                : "You can upgrade your subscription at any time."
                              : userDetails?.user.subscriptionStatus === "downgrading"
                              ? `Your PRO plan will change to Standard on ${userDetails.user.subscriptionEndDate ? new Date(userDetails.user.subscriptionEndDate).toLocaleDateString() : "the end of your billing period"}`
                              : userDetails?.user.subscriptionStatus === "canceled"
                              ? "Your subscription has ended. Subscribe again to continue using our services."
                              : null}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* No Account Message */}
                  {!userDetails?.exists && (
                    <div className="border-t border-neutral-800 pt-4">
                      <p className="text-neutral-400 text-center md:text-left">No account found</p>
                    </div>
                  )}
                </div>
              </Card>
            </section>

            {/* Danger Zone */}
            <section>
              <h2 className="text-2xl mb-4">Danger Zone</h2>
              <Card className="bg-neutral-900/50 border-red-500/20 p-6">
                <div className="flex flex-col gap-4">
                  <p className="text-neutral-400">
                    You are required to cancel your subscription before deleting your account.
                  </p>
                  {isLoading ? (
                    <Spinner />
                  ) : (
                  <Button 
                    onClick={() => userDetails?.exists ? deleteUser() : addUser()}
                    variant="outline"
                      disabled={userDetails?.exists ? userDetails?.user?.subscriptionStatus === "active" : false}
                      className="w-fit text-red-500 border-red-500/50 hover:bg-red-500/10 rounded-[40px]"
                  >
                   {userDetails?.exists ? "Delete Account" : "Create Account"}
                  </Button>
                  )}
                  {session ? (
                    <Button 
                      onClick={() => signOut()}
                    variant="outline"
                    className="w-fit text-red-500 border-red-500/50 hover:bg-red-500/10 rounded-[40px]"
                  >
                      Sign Out
                    </Button>
                  ) : (
                    <Button 
                      onClick={() => signIn("google")}
                      variant="outline"
                      className="w-fit text-green-500 border-green-500/50 hover:bg-green-500/10 rounded-[40px]"
                    >
                      Sign In
                    </Button>
                  )}
                </div>
              </Card>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}