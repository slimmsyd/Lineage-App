import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/lib/authOptions";
import dbConnect from '@/lib/dbConnect';
import Invitation from '@/app/api/models/Invitation';
import User from '@/app/api/models/User';
import Workspace from '@/app/api/models/Workspace';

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

    // Find the invitation and populate workspace and inviter details
    const invitation = await Invitation.findById(params.id)
      .populate('workspaceId')
      .populate('inviterId');

    if (!invitation) {
      return NextResponse.json({ success: false, error: 'Invitation not found' }, { status: 404 });
    }

    // Verify that the current user is the invitee
    if (invitation.email !== session.user.email) {
      return NextResponse.json({ success: false, error: 'Not authorized to accept this invitation' }, { status: 403 });
    }

    // Get the user
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    // Check if user is already a member
    const workspace = await Workspace.findById(invitation.workspaceId);
    if (!workspace) {
      return NextResponse.json({ success: false, error: 'Workspace not found' }, { status: 404 });
    }

    const existingMember = workspace.members.find(
      (m: any) => m.userId.toString() === user._id.toString()
    );

    if (existingMember) {
      return NextResponse.json({ success: false, error: 'Already a member of this workspace' }, { status: 400 });
    }

    // Add user to workspace
    workspace.members.push({
      userId: user._id,
      role: 'member',
      email: user.email,
      joinedAt: new Date()
    });
    await workspace.save();

    // Add workspace to user's workspaces
    user.workspaces.push({
      workspaceId: workspace._id,
      role: 'member',
      joinedAt: new Date()
    });
    await user.save();

    // Mark invitation as accepted
    invitation.status = 'accepted';
    invitation.acceptedAt = new Date();
    await invitation.save();

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error accepting invitation:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to accept invitation' },
      { status: 500 }
    );
  }
} 