import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Invitation from '@/app/api/models/Invitation';
import Workspace from '@/app/api/models/Workspace';
import User from '@/app/api/models/User';
import mongoose from 'mongoose';

export async function POST(
  request: Request,
  { params }: { params: { token: string } }
) {
  try {
    await dbConnect();
    const { token } = params;
    const { userId } = await request.json();

    console.log('Processing invitation acceptance:', { token, userId });

    // Find and validate invitation
    const invitation = await Invitation.findOne({ token, status: 'pending' });
    if (!invitation) {
      console.log('Invitation not found or not pending');
      return NextResponse.json(
        { success: false, error: 'Invalid or already accepted invitation' },
        { status: 404 }
      );
    }

    if (invitation.expiresAt < new Date()) {
      console.log('Invitation expired');
      return NextResponse.json(
        { success: false, error: 'Invitation has expired' },
        { status: 400 }
      );
    }

    // Convert IDs to ObjectId
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const workspaceObjectId = new mongoose.Types.ObjectId(invitation.workspaceId);

    // Start a session for the transaction
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Find workspace and user
      const [workspace, user] = await Promise.all([
        Workspace.findById(workspaceObjectId).session(session),
        User.findById(userObjectId).session(session)
      ]);

      if (!workspace) {
        await session.abortTransaction();
        return NextResponse.json(
          { success: false, error: 'Workspace not found' },
          { status: 404 }
        );
      }

      if (!user) {
        await session.abortTransaction();
        return NextResponse.json(
          { success: false, error: 'User not found' },
          { status: 404 }
        );
      }

      // Check if user is already a member of the workspace
      const existingMember = workspace.members.find(
        (m: any) => m.userId.toString() === userObjectId.toString()
      );

      if (existingMember) {
        await session.abortTransaction();
        return NextResponse.json(
          { success: false, error: 'User is already a member of this workspace' },
          { status: 400 }
        );
      }

      // Add user to workspace members
      const newMember = {
        userId: userObjectId,
        role: 'member',
        joinedAt: new Date()
      };
      workspace.members.push(newMember);

      // Add workspace to user's workspaces
      user.workspaces = user.workspaces || [];
      user.workspaces.push({
        workspaceId: workspaceObjectId,
        role: 'member',
        joinedAt: new Date()
      });

      // Update invitation status
      invitation.status = 'accepted';

      // Save all changes
      await Promise.all([
        workspace.save({ session }),
        user.save({ session }),
        invitation.save({ session })
      ]);

      // Commit the transaction
      await session.commitTransaction();

      return NextResponse.json({
        success: true,
        message: 'Successfully joined workspace'
      });
    } catch (error) {
      // If anything fails, abort the transaction
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  } catch (error: any) {
    console.error('Error accepting invitation:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
} 