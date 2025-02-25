import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Workspace from '@/app/api/models/Workspace';
import User from '@/app/api/models/User';
import { getServerSession } from 'next-auth';

interface CreateWorkspaceBody {
  name: string;
  entityId: string;
  entityName: string;
  metadataTxId: string;
  type?: string;
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    
    // Get the current user session
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json() as CreateWorkspaceBody;
    const { 
      name, 
      entityId, 
      entityName, 
      metadataTxId,
      type = 'family'
    } = body;

    // Check if user already has a workspace
    const existingWorkspace = await Workspace.findOne({
      $or: [
        { ownerId: session.user.id },
        { 'members.userId': session.user.id }
      ]
    });

    if (existingWorkspace) {
      return NextResponse.json({
        success: false,
        error: 'Users are limited to one workspace at this time'
      }, { status: 400 });
    }

    // Validate required fields
    if (!name || !entityId || !entityName || !metadataTxId) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields'
      }, { status: 400 });
    }

    // Create workspace using the existing model structure
    const workspace = await Workspace.create({
      name,
      ownerId: session.user.id,
      entityId,
      entityName,
      metadataTxId,
      type,
      members: [{
        userId: session.user.id,
        role: 'admin',
        joinedAt: new Date()
      }]
    });

    // Update user with workspace info
    await User.findByIdAndUpdate(
      session.user.id,
      {
        $push: {
          workspaces: {
            workspaceId: workspace._id,
            role: 'admin',
            joinedAt: new Date(),
            entityId,
            entityName,
            metadataTxId,
            type
          }
        },
        $setOnInsert: { primaryWorkspaceId: workspace._id }
      },
      { 
        new: true,
        upsert: true 
      }
    );

    return NextResponse.json({ 
      success: true, 
      workspace: workspace.toObject()
    });

  } catch (error: any) {
    console.error('Error creating workspace:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to create workspace'
      },
      { status: 500 }
    );
  }
} 