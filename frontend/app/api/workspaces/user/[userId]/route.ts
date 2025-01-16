import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Workspace from '@/app/api/models/Workspace';
import mongoose from 'mongoose';

export async function GET(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    await dbConnect();
    const { userId } = params;

    console.log('Fetching workspace for user ID:', userId);

    // Convert userId to ObjectId
    const userObjectId = new mongoose.Types.ObjectId(userId);

    // Find workspace where the user is either the owner or a member
    const workspace = await Workspace.findOne({
      $or: [
        { ownerId: userObjectId },
        { 'members.userId': userObjectId }
      ]
    }).populate('members.userId', 'name email profileImage familyRole');

    console.log('Found workspace:', workspace);

    if (!workspace) {
      return NextResponse.json(
        { success: false, error: 'No workspace found for this user' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      workspace
    });
  } catch (error: any) {
    console.error('Error fetching workspace:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
} 