import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/lib/authOptions";
import dbConnect from '@/lib/dbConnect';
import Invitation from '@/app/api/models/Invitation';
import User from '@/app/api/models/User';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    // Find the invitation
    const invitation = await Invitation.findById(params.id);
    if (!invitation) {
      return NextResponse.json({ success: false, error: 'Invitation not found' }, { status: 404 });
    }

    // Verify that the current user is the invitee
    if (invitation.email !== session.user.email) {
      return NextResponse.json({ success: false, error: 'Not authorized to decline this invitation' }, { status: 403 });
    }

    // Delete the invitation
    await Invitation.findByIdAndDelete(params.id);

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error declining invitation:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to decline invitation' },
      { status: 500 }
    );
  }
} 