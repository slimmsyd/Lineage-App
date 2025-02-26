import { NextResponse } from 'next/server';
import { getMediaModel } from '@/app/api/models/Media';
import dbConnect from '@/lib/dbConnect';
import mongoose from 'mongoose';

export async function GET(
  request: Request,
  { params }: { params: { workspaceId: string } }
) {
  try {
    await dbConnect();
    const Media = await getMediaModel();

    // Fetch media for the workspace
    const media = await Media.find({
      workspaceId: new mongoose.Types.ObjectId(params.workspaceId)
    })
    .sort({ createdAt: -1 }) // Most recent first
    .lean(); // Convert to plain JavaScript objects

    return NextResponse.json({
      success: true,
      media
    });
  } catch (error) {
    console.error('Error fetching workspace media:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch workspace media' 
      },
      { status: 500 }
    );
  }
} 