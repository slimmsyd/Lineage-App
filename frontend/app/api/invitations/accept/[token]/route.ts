import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Invitation from '@/app/api/models/Invitation';
import Workspace from '@/app/api/models/Workspace';
import User from '@/app/api/models/User';

function getInverseRelationship(relationship: string): string {
  const inverseMap: Record<string, string> = {
    'mother': 'child',
    'father': 'child',
    'son': 'parent',
    'daughter': 'parent',
    'spouse': 'spouse',
    'brother': 'brother',
    'sister': 'sister',
    'cousin': 'cousin',
    'aunt': 'niece/nephew',
    'uncle': 'niece/nephew',
    'niece': 'aunt/uncle',
    'nephew': 'aunt/uncle',
    'grandfather': 'grandchild',
    'grandmother': 'grandchild',
    'grandson': 'grandparent',
    'granddaughter': 'grandparent'
  };
  return inverseMap[relationship] || 'unknown';
}

export async function POST(
  req: Request,
  { params }: { params: { token: string } }
) {
  console.log("Processing invitation acceptance for token:", params.token);
  
  try {
    await dbConnect();
    const { userId, email, relationshipToInviter } = await req.json();
    console.log("Accepting invitation for user:", userId, "email:", email);

    // Find the invitation
    const invitation = await Invitation.findOne({ 
      token: params.token,
      email: email,
      expiresAt: { $gt: new Date() } 
    });

    if (!invitation) {
      console.error("Invitation not found or expired");
      return NextResponse.json(
        { success: false, error: 'Invalid or expired invitation' },
        { status: 404 }
      );
    }

    console.log("Found invitation:", invitation);

    // Find both workspace and user
    const [workspace, user] = await Promise.all([
      Workspace.findById(invitation.workspaceId),
      User.findById(userId)
    ]);

    if (!workspace) {
      console.error("Workspace not found:", invitation.workspaceId);
      return NextResponse.json(
        { success: false, error: 'Workspace not found' },
        { status: 404 }
      );
    }

    if (!user) {
      console.error("User not found:", userId);
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if user is already a member
    const existingMember = workspace.members.find(
      (m: any) => m.userId.toString() === userId.toString()
    );

    if (existingMember) {
      console.log("User is already a member of workspace");
      return NextResponse.json(
        { success: false, error: 'Already a member of this workspace' },
        { status: 400 }
      );
    }

    // Add user to workspace members with relationship info
    const memberData = {
      userId,
      email,
      role: 'member',
      joinedAt: new Date(),
      invitedBy: invitation.inviterId,
      relationshipToInviter
    };
    workspace.members.push(memberData);

    // Add workspace to user's workspaces
    if (!user.workspaces) {
      user.workspaces = [];
    }
    user.workspaces.push({
      workspaceId: workspace._id,
      role: 'member',
      joinedAt: new Date(),
      invitedBy: invitation.inviterId,
      relationshipToInviter
    });

    // Also add to family connections for both users
    if (!user.familyConnections) {
      user.familyConnections = [];
    }

    // Add connection for new user
    user.familyConnections.push({
      relatedUserId: invitation.inviterId,
      relationship: relationshipToInviter,
      confirmed: true
    });

    // Find inviter and add inverse relationship
    const inviter = await User.findById(invitation.inviterId);
    if (inviter) {
      if (!inviter.familyConnections) {
        inviter.familyConnections = [];
      }
      inviter.familyConnections.push({
        relatedUserId: user._id,
        relationship: getInverseRelationship(relationshipToInviter),
        confirmed: true
      });
      await inviter.save();
    }

    console.log("Adding user to workspace:", {
      userId: user._id,
      workspaceId: workspace._id,
      workspaceMembers: workspace.members,
      userWorkspaces: user.workspaces
    });

    // Save both workspace and user
    await Promise.all([
      workspace.save(),
      user.save()
    ]);

    // Mark invitation as used
    invitation.usedAt = new Date();
    invitation.acceptedBy = userId;
    invitation.status = 'accepted';
    await invitation.save();

    console.log("Successfully updated workspace and user");
    return NextResponse.json({ 
      success: true,
      workspace,
      user
    });

  } catch (error: any) {
    console.error("Error accepting invitation:", error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to accept invitation' },
      { status: 500 }
    );
  }
} 