import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/lib/authOptions";
import dbConnect from '@/lib/dbConnect';
import Workspace from '@/app/api/models/Workspace';
import User from '@/app/api/models/User';
import Invitation from '@/app/api/models/Invitation';

export async function POST(
  request: Request,
  { params }: { params: { token: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    // Find and validate invitation
    const invitation = await Invitation.findOne({
      token: params.token,
      status: 'pending',
      expiresAt: { $gt: new Date() }
    });

    if (!invitation) {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired invitation' },
        { status: 404 }
      );
    }

    // Get or create user
    let user = await User.findOne({ email: session.user.email });
    if (!user) {
      user = await User.create({
        email: session.user.email,
        name: session.user.name || session.user.email.split('@')[0],
        familyRole: 'pending'
      });
    }

    // Add user to workspace
    const workspace = await Workspace.findById(invitation.workspaceId);
    if (!workspace) {
      return NextResponse.json(
        { success: false, error: 'Workspace not found' },
        { status: 404 }
      );
    }

    // Check if user is already a member
    const existingMember = workspace.members.find(
      (m: any) => m.userId.toString() === user._id.toString()
    );
    if (existingMember) {
      return NextResponse.json(
        { success: false, error: 'Already a member of this workspace' },
        { status: 400 }
      );
    }

    // Add member to workspace
    await Workspace.findByIdAndUpdate(invitation.workspaceId, {
      $addToSet: {
        members: {
          userId: user._id,
          role: 'member',
          joinedAt: new Date()
        }
      }
    });

    // Add workspace to user's workspaces
    await User.findByIdAndUpdate(user._id, {
      $addToSet: {
        workspaces: {
          workspaceId: invitation.workspaceId,
          role: 'member',
          joinedAt: new Date()
        }
      }
    });

    // Mark invitation as accepted
    invitation.status = 'accepted';
    await invitation.save();

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error accepting invitation:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to accept invitation' },
      { status: 500 }
    );
  }
}

export async function GET(
  request: Request,
  { params }: { params: { token: string } }
) {
  try {
    await dbConnect();

    // Find and validate invitation
    const invitation = await Invitation.findOne({
      token: params.token,
      status: 'pending',
      expiresAt: { $gt: new Date() }
    }).populate('workspaceId', 'name');

    if (!invitation) {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired invitation' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      invitation: {
        workspaceName: invitation.workspaceId.name,
        email: invitation.email
      }
    });
  } catch (error: any) {
    console.error('Error fetching invitation:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch invitation' },
      { status: 500 }
    );
  }
} 