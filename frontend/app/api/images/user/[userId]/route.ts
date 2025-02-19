import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MongoDB URI is not configured');
    }

    // Get MongoDB client from the connection pool
    const client = await clientPromise;
    const db = client.db();
    console.log('Connected to MongoDB');

    // Find all files for this user
    const files = await db.collection('images.files')
      .find({
        'metadata.userId': params.userId
      })
      .sort({ uploadDate: -1 })
      .toArray();

    // Transform the data
    const images = files.map(file => ({
      id: file._id.toString(),
      filename: file.filename,
      contentType: file.metadata.contentType,
      size: file.length,
      uploadDate: file.uploadDate,
      metadata: file.metadata,
      url: `/api/images/${file._id.toString()}`
    }));

    return NextResponse.json({
      success: true,
      images
    });

  } catch (error) {
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      code: error instanceof Error ? (error as any).code : undefined,
      stack: error instanceof Error ? error.stack : undefined
    });
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to list files'
    }, { status: 500 });
  }
} 