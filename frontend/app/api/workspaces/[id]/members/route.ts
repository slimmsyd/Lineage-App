import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Workspace from '@/app/api/models/Workspace';
import User from '@/app/api/models/User';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();
    const workspaceId = params.id;

    // Find the workspace and populate member details
    const workspace = await Workspace.findById(workspaceId)
      .populate({
        path: 'members.userId',
        model: User,
        select: 'name email profileImage occupation phoneNumber birthDay maritalStatus location bio interests familyRole'
      });

    if (!workspace) {
      return NextResponse.json(
        { success: false, error: 'Workspace not found' },
        { status: 404 }
      );
    }

    // Transform the data to a more usable format
    const members = workspace.members.map((member: any) => ({
      userId: member.userId._id,
      role: member.role,
      joinedAt: member.joinedAt,
      name: member.userId.name,
      email: member.userId.email,
      profileImage: member.userId.profileImage,
      occupation: member.userId.occupation,
      phoneNumber: member.userId.phoneNumber,
      birthDay: member.userId.birthDay,
      maritalStatus: member.userId.maritalStatus,
      location: member.userId.location,
      bio: member.userId.bio,
      interests: member.userId.interests,
      familyRole: member.userId.familyRole
    }));

    return NextResponse.json({
      success: true,
      workspace: {
        id: workspace._id,
        name: workspace.name,
        members
      }
    });

  } catch (error: any) {
    console.error('Error fetching workspace members:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();
    const workspaceId = params.id;
    const { userId, role = 'member' } = await request.json();

    // Find the workspace and update members
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return NextResponse.json(
        { success: false, error: 'Workspace not found' },
        { status: 404 }
      );
    }

    // Add member to workspace
    workspace.members.push({
      userId,
      role,
      joinedAt: new Date()
    });
    await workspace.save();

    // Update user's workspaces array
    await User.findByIdAndUpdate(userId, {
      $push: {
        workspaces: {
          workspaceId: workspaceId,
          role: role,
          joinedAt: new Date()
        }
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Member added successfully'
    });

  } catch (error: any) {
    console.error('Error adding workspace member:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
} 