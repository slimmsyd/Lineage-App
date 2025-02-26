import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { getWorkspaceModel } from '@/app/api/models/Workspace';
import { getUserModel } from '@/app/api/models/User';

interface WorkspaceMember {
  userId: {
    name: string;
    familyConnections?: Array<{
      relatedUserId: string;
      relationship: string;
      confirmed: boolean;
    }>;
  };
}

export async function GET(
  request: Request,
  { params }: { params: { workspaceId: string } }
) {
  try {
    await dbConnect();
    const WorkspaceModel = await getWorkspaceModel();
    const UserModel = await getUserModel();
    
    const workspace = await WorkspaceModel.findById(params.workspaceId)
      .populate({
        path: 'members.userId',
        populate: {
          path: 'familyConnections.relatedUserId',
          select: 'name email profileImage _id'
        }
      });

    if (!workspace) {
      return NextResponse.json(
        { success: false, error: 'Workspace not found' },
        { status: 404 }
      );
    }

    // Clean up and filter family connections
    workspace.members.forEach(async (member: any) => {
      if (member.userId && member.userId.familyConnections) {
        // Filter out invalid connections
        const validConnections = member.userId.familyConnections.filter(
          (conn: any) => 
            conn.relatedUserId && 
            typeof conn.relatedUserId === 'object' &&
            conn.relatedUserId._id &&
            conn.confirmed
        );

        // Update the member's connections in the response
        member.userId.familyConnections = validConnections;

        // Clean up the database by removing invalid connections
        try {
          await UserModel.findByIdAndUpdate(member.userId._id, {
            $set: { familyConnections: validConnections }
          });
        } catch (error) {
          console.error('Error cleaning up family connections:', error);
        }
      }
    });

    // console.log('Cleaned workspace members:', workspace.members.map((m: any) => ({
    //   name: m.userId.name,
    //   connections: m.userId.familyConnections
    // })));

    return NextResponse.json({ success: true, workspace });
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
  { params }: { params: { workspaceId: string } }
) {
  try {
    await dbConnect();
    const workspaceId = params.workspaceId;
    const { userId, role = 'member' } = await request.json();

    const WorkspaceModel = await getWorkspaceModel();
    const UserModel = await getUserModel();

    // Find the workspace and update members
    const workspace = await WorkspaceModel.findById(workspaceId);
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
    await UserModel.findByIdAndUpdate(userId, {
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