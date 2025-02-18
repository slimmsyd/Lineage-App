import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Workspace from '@/app/api/models/Workspace';
import User from '@/app/api/models/User';

interface CreateWorkspaceBody {
  name: string;
  ownerId: string;
  entityId: string;
  entityName: string;
  metadataTxId: string;
  type: string;
  members: Array<{
    userId: string;
    role: string;
  }>;
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    const body = await req.json() as CreateWorkspaceBody;
    const { 
      name, 
      ownerId, 
      entityId, 
      entityName, 
      metadataTxId,
      type,
      members 
    } = body;

    // Check if user already has a workspace
    const existingWorkspace = await Workspace.findOne({
      $or: [
        { ownerId },
        { 'members.userId': ownerId }
      ]
    });

    if (existingWorkspace) {
      return NextResponse.json({
        success: false,
        error: 'Users are limited to one workspace at this time'
      }, { status: 400 });
    }

    // Add debug logging
    console.log("Received request body:", body);

    // Validate required fields
    if (!entityId || !entityName || !metadataTxId) {
      console.error("Missing required ArDrive fields:", { entityId, entityName, metadataTxId });
      return NextResponse.json({
        success: false,
        error: 'Missing required ArDrive fields'
      }, { status: 400 });
    }

    // Create workspace document with explicit ArDrive fields
    const workspaceData = {
      name,
      ownerId,
      entityId,    
      entityName,  
      metadataTxId,
      type: type || 'family', // Ensure type is included
      members: [{
        userId: ownerId,
        role: 'admin',
        joinedAt: new Date()
      }]
    };

    console.log("Creating workspace with data:", workspaceData);

    const workspace = await Workspace.create(workspaceData);
    console.log("Raw workspace after creation:", workspace.toObject());
    
    // Fetch the complete workspace to verify fields were saved
    const savedWorkspace = await Workspace.findById(workspace._id);
    console.log("Fetched workspace after save:", savedWorkspace?.toObject());

    if (!savedWorkspace?.entityId || !savedWorkspace?.entityName || !savedWorkspace?.metadataTxId) {
      console.error("ArDrive fields missing after save!");
      throw new Error("Failed to save ArDrive fields");
    }

    // Update user with workspace info
    const userUpdate = await User.findByIdAndUpdate(
      ownerId,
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

    console.log("Updated user workspaces:", userUpdate?.workspaces);

    // Return complete workspace object
    return NextResponse.json({ 
      success: true, 
      workspace: {
        ...workspace.toObject(),
        entityId,
        entityName,
        metadataTxId
      }
    });

  } catch (error: any) {
    console.error('Error creating workspace:', error);
    console.error('Error details:', error.errors); // Log mongoose validation errors
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to create workspace',
        details: error.errors
      },
      { status: 500 }
    );
  }
} 