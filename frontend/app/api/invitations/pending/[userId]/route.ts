import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/lib/authOptions";
import dbConnect from '@/lib/dbConnect';
import Invitation from '@/app/api/models/Invitation';
import User from '@/app/api/models/User';

export async function GET(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    // Get the user's email
    const user = await User.findById(params.userId);
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    // Find all pending invitations for this user's email
    const invitations = await Invitation.find({
      email: user.email,
      status: 'pending',
      expiresAt: { $gt: new Date() }
    }).populate({
      path: 'inviterId',
      select: 'name email'
    }).populate({
      path: 'workspaceId',
      select: 'name'
    });

    // Transform the invitations to include inviter name
    const transformedInvitations = invitations.map(invitation => ({
      _id: invitation._id,
      token: invitation.token,
      inviterName: invitation.inviterId.name,
      inviterEmail: invitation.inviterId.email,
      workspaceName: invitation.workspaceId.name,
      createdAt: invitation.createdAt
    }));

    return NextResponse.json({
      success: true,
      invitations: transformedInvitations
    });

  } catch (error) {
    console.error('Error fetching pending invitations:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch pending invitations' },
      { status: 500 }
    );
  }
} 