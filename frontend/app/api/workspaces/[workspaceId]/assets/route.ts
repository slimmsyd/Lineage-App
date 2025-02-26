import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import connectToDatabase from '@/lib/db';
import { getMediaModel } from '@/app/api/models/Media';
import mongoose from 'mongoose';

export async function GET(
  request: Request,
  { params }: { params: { workspaceId: string } }
) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { workspaceId } = params;
    if (!workspaceId) {
      return NextResponse.json(
        { error: 'Workspace ID is required' },
        { status: 400 }
      );
    }

    // Ensure database connection
    await connectToDatabase();

    // Get the Media model after connection is established
    const Media = getMediaModel();

    // Convert workspaceId to ObjectId
    const workspaceObjectId = new mongoose.Types.ObjectId(workspaceId);

    // Fetch all media assets for the workspace
    const assets = await Media.find({ workspaceId: workspaceObjectId })
      .sort({ createdAt: -1 })
      .lean();

    // Transform the assets to include all necessary fields
    const transformedAssets = assets.map(asset => ({
      id: asset._id.toString(),
      url: asset.metadata?.renderUrl || asset.metadata?.pinataUrl || '',
      filename: asset.fileName,
      contentType: asset.contentType,
      uploadDate: asset.createdAt,
      metadata: {
        date: asset.metadata?.date || null,
        description: asset.metadata?.description || '',
        location: asset.metadata?.location || '',
        people: asset.metadata?.people || [],
        story: asset.metadata?.story || '',
        renderUrl: asset.metadata?.renderUrl || asset.metadata?.pinataUrl || ''
      }
    }));

    return NextResponse.json({ assets: transformedAssets });
  } catch (error) {
    console.error('Error fetching workspace assets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch workspace assets' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { workspaceId: string; assetId: string } }
) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { workspaceId, assetId } = params;
    if (!workspaceId || !assetId) {
      return NextResponse.json(
        { error: 'Workspace ID and Asset ID are required' },
        { status: 400 }
      );
    }

    // Ensure database connection
    await connectToDatabase();

    // Get the Media model after connection is established
    const Media = getMediaModel();

    // Convert IDs to ObjectId
    const workspaceObjectId = new mongoose.Types.ObjectId(workspaceId);
    const assetObjectId = new mongoose.Types.ObjectId(assetId);

    // Delete the asset
    const result = await Media.findOneAndDelete({
      _id: assetObjectId,
      workspaceId: workspaceObjectId
    });

    if (!result) {
      return NextResponse.json(
        { error: 'Asset not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting workspace asset:', error);
    return NextResponse.json(
      { error: 'Failed to delete workspace asset' },
      { status: 500 }
    );
  }
} 