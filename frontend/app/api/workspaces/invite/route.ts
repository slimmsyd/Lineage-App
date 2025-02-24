import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/lib/authOptions";
import dbConnect from '@/lib/dbConnect';
import Workspace from '@/app/api/models/Workspace';
import User from '@/app/api/models/User';
import Invitation from '@/app/api/models/Invitation';
import crypto from 'crypto';
import { sendEmail } from '@/lib/email';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { workspaceId, email, message, relationship } = await req.json();

    // Get current user
    const currentUser = await User.findOne({ email: session.user.email });
    if (!currentUser) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    // Check if user has permission to invite
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return NextResponse.json({ success: false, error: 'Workspace not found' }, { status: 404 });
    }

    const userMembership = workspace.members.find(
      (m: any) => m.userId.toString() === currentUser._id.toString()
    );

    if (!userMembership || !['admin', 'member'].includes(userMembership.role)) {
      return NextResponse.json({ success: false, error: 'Not authorized to invite members' }, { status: 403 });
    }

    // Check if invitee is already a member
    const existingMember = workspace.members.find(
      (m: any) => m.email === email
    );
    if (existingMember) {
      return NextResponse.json({ success: false, error: 'User is already a member' }, { status: 400 });
    }

    // Check if the invited user exists
    const invitedUser = await User.findOne({ email });

    if (invitedUser) {
      // For existing users, create a pending relationship NFT
      try {
        await User.createPendingNFT(
          invitedUser._id.toString(),
          currentUser._id.toString(),
          relationship,
          workspaceId
        );

        return NextResponse.json({ 
          success: true, 
          isExistingUser: true,
          message: 'Pending request created'
        });
      } catch (error) {
        console.error('Error creating pending NFT:', error);
        return NextResponse.json({ 
          success: false, 
          error: 'Failed to create pending request' 
        }, { status: 500 });
      }
    }

    // For new users, proceed with email invitation
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 
                   (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://www.kinnected.life');

    // Generate invitation token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // Expires in 7 days

    // Create invitation record
    const invitation = await Invitation.create({
      workspaceId,
      inviterId: currentUser._id,
      email,
      token,
      expiresAt
    });

    const inviteUrl = `${baseUrl}/invite/accept/${token}`;

    // Send invitation email
    try {
      await sendEmail({
        to: email,
        subject: `${currentUser.name} invited you to join their family workspace`,
        html: `
          <div>
            <h1>You've been invited to join a family workspace!</h1>
            <p>${currentUser.name} (${currentUser.email}) has invited you to join their family workspace on Kinnected.</p>
            ${message ? `<p>Message from ${currentUser.name}:</p><p>${message}</p>` : ''}
            <p>Click the link below to accept the invitation:</p>
            <a href="${inviteUrl}">${inviteUrl}</a>
          </div>
        `
      });
    } catch (error) {
      console.error('Error sending email:', error);
      // Don't fail the request if email fails, just log it
    }

    return NextResponse.json({ 
      success: true,
      isExistingUser: false,
      message: 'Invitation sent successfully'
    });

  } catch (error: any) {
    console.error('Error sending invitation:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to send invitation' },
      { status: 500 }
    );
  }
} 