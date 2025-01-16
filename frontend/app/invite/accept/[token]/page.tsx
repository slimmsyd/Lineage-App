'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { signIn } from 'next-auth/react';

interface InvitationDetails {
  workspaceName: string;
  email: string;
}

export default function AcceptInvitationPage({
  params
}: {
  params: { token: string }
}) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [invitation, setInvitation] = useState<InvitationDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAccepting, setIsAccepting] = useState(false);

  useEffect(() => {
    const fetchInvitation = async () => {
      try {
        const response = await fetch(`/api/workspaces/invite/accept/${params.token}`);
        const data = await response.json();

        if (data.success) {
          setInvitation(data.invitation);
        } else {
          setError(data.error || 'Invalid invitation');
        }
      } catch (error) {
        setError('Failed to fetch invitation details');
      } finally {
        setIsLoading(false);
      }
    };

    fetchInvitation();
  }, [params.token]);

  const handleAcceptInvitation = async () => {
    if (!session) {
      // Store the token in localStorage to redirect back after auth
      localStorage.setItem('pendingInvitation', params.token);
      signIn(undefined, { callbackUrl: `/invite/accept/${params.token}` });
      return;
    }

    setIsAccepting(true);
    try {
      const response = await fetch(`/api/workspaces/invite/accept/${params.token}`, {
        method: 'POST'
      });
      const data = await response.json();

      if (data.success) {
        router.push('/app/dashboard');
      } else {
        setError(data.error || 'Failed to accept invitation');
      }
    } catch (error) {
      setError('Failed to accept invitation');
    } finally {
      setIsAccepting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center p-4">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !invitation) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="mb-6">
            <Image
              src="/assets/KinnectLogo.png"
              alt="Logo"
              width={64}
              height={64}
              className="mx-auto"
            />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid Invitation</h1>
          <p className="text-gray-500 mb-6">{error || 'This invitation link is invalid or has expired.'}</p>
          <Button
            onClick={() => router.push('/')}
            className="w-full bg-[#3B35C3] hover:bg-[#3B35C3]/90 text-white"
          >
            Return Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8">
        <div className="mb-6">
          <Image
            src="/assets/KinnectLogo.png"
            alt="Logo"
            width={64}
            height={64}
            className="mx-auto"
          />
        </div>
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Join {invitation.workspaceName}
          </h1>
          <p className="text-gray-500">
            You've been invited to join this family workspace on Lineage.
          </p>
        </div>

        {session?.user?.email !== invitation.email && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-yellow-800">
              This invitation was sent to {invitation.email}. You're currently signed in as {session?.user?.email}.
            </p>
          </div>
        )}

        <Button
          onClick={handleAcceptInvitation}
          disabled={isAccepting}
          className="w-full bg-[#3B35C3] hover:bg-[#3B35C3]/90 text-white mb-4"
        >
          {isAccepting ? 'Accepting...' : session ? 'Accept Invitation' : 'Sign in to Accept'}
        </Button>

        {session && (
          <button
            onClick={() => signIn(undefined, { callbackUrl: `/invite/accept/${params.token}` })}
            className="w-full text-sm text-gray-500 hover:text-gray-700"
          >
            Switch Account
          </button>
        )}
      </div>
    </div>
  );
} 