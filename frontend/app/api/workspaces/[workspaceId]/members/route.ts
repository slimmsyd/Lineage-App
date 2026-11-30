import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { getWorkspaceModel } from '@/app/api/models/Workspace';
import { getUserModel } from '@/app/api/models/User';
import { prisma } from '@/lib/prisma';
import {
  findSessionUser,
  toWorkspaceWithFamily,
  workspaceInclude,
} from '@/lib/familyWorkspace';

export async function GET(
  request: Request,
  { params }: { params: { workspaceId: string } }
) {
  try {
    const user = await findSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const workspace = await prisma.workspace.findUnique({
      where: { id: params.workspaceId },
      include: workspaceInclude,
    });

    if (!workspace || !workspace.members.some((member) => member.userId === user.id)) {
      return NextResponse.json(
        { success: false, error: 'Workspace not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      workspace: await toWorkspaceWithFamily(workspace),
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