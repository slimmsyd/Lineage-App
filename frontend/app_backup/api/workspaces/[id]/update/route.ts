import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/lib/authOptions";
import dbConnect from '@/lib/dbConnect';
import Workspace from '@/app/api/models/Workspace';
import User from '@/app/api/models/User';

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { name } = await request.json();

    // Get current user
    const currentUser = await User.findOne({ email: session.user.email });
    if (!currentUser) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    // Find workspace and verify admin status
    const workspace = await Workspace.findById(params.id);
    if (!workspace) {
      return NextResponse.json({ success: false, error: 'Workspace not found' }, { status: 404 });
    }

    const userMembership = workspace.members.find(
      (m: any) => m.userId.toString() === currentUser._id.toString()
    );

    if (!userMembership || userMembership.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Only admins can update workspace settings' },
        { status: 403 }
      );
    }

    // Update workspace name
    workspace.name = name;
    await workspace.save();

    return NextResponse.json({
      success: true,
      workspace
    });

  } catch (error: any) {
    console.error('Error updating workspace:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update workspace' },
      { status: 500 }
    );
  }
} 