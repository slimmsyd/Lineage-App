import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

// Add to favs
export async function POST(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    // Get MongoDB client
    const client = await clientPromise;
    const db = client.db();
    console.log('Connected to MongoDB');

    const { mediaId } = await request.json();
    
    // Convert IDs to ObjectId
    const userObjectId = new ObjectId(params.userId);

    // First get current state
    const user = await db.collection('users').findOne({
      _id: userObjectId
    });

    console.log('Current user state:', {
      userId: params.userId,
      hasFavs: !!user?.favs,
      currentFavs: user?.favs
    });

    // Check if mediaId already exists in favs
    const isFavorited = user?.favs?.includes(mediaId);
    
    // Update based on current state
    const updateOperation = isFavorited
      ? { $pull: { favs: mediaId } }  // Remove if exists
      : { $addToSet: { favs: mediaId } };  // Add if doesn't exist

    // Update with MongoDB
    const result = await db.collection('users').updateOne(
      { _id: userObjectId },
      updateOperation
    );

    // Get updated state
    const updatedUser = await db.collection('users').findOne({
      _id: userObjectId
    });

    console.log('Update result:', {
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
      newFavs: updatedUser?.favs,
      operation: isFavorited ? 'removed' : 'added'
    });

    return NextResponse.json({
      success: true,
      message: isFavorited ? 'Removed from favs' : 'Added to favs',
      mediaId: mediaId,
      before: user?.favs,
      after: updatedUser?.favs,
      updateResult: result
    });

  } catch (error) {
    console.error("Error updating favs:", error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}

// Simple GET to list favs
export async function GET(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    const client = await clientPromise;
    const db = client.db();
    
    const userObjectId = new ObjectId(params.userId);
    const user = await db.collection('users').findOne({
      _id: userObjectId
    });
    
    console.log("Current favs:", user?.favs);

    return NextResponse.json({
      success: true,
      favorites: user?.favs || []  // Return as favorites for backward compatibility
    });

  } catch (error) {
    console.error("Error listing favs:", error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}

// Add to favs
export async function PUT(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    // Get MongoDB client
    const client = await clientPromise;
    const db = client.db();
    console.log('Connected to MongoDB');

    const { mediaId } = await request.json();
    
    // Convert IDs to ObjectId
    const userObjectId = new ObjectId(params.userId);

    console.log("Adding to favs:", {
      userId: params.userId,
      mediaId: mediaId
    });

    // First get current state
    const user = await db.collection('users').findOne({
      _id: userObjectId
    });
    console.log('Current user state:', {
      userId: params.userId,
      hasFavs: !!user?.favs,
      currentFavs: user?.favs
    });

    // Update directly with MongoDB using $push
    const result = await db.collection('users').updateOne(
      { _id: userObjectId },
      { 
        $push: { favs: mediaId }  // Store the mediaId as a string in favs
      }
    );

    // Get updated state
    const updatedUser = await db.collection('users').findOne({
      _id: userObjectId
    });

    console.log('Update result:', {
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
      newFavs: updatedUser?.favs
    });

    return NextResponse.json({
      success: true,
      message: 'Added to favs',
      mediaId: mediaId,
      before: user?.favs,
      after: updatedUser?.favs,
      updateResult: result
    });

  } catch (error) {
    console.error("Error adding to favs:", error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}

// Simple DELETE to remove from favs
export async function DELETE(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    const client = await clientPromise;
    const db = client.db();
    const { mediaId } = await request.json();
    
    const userObjectId = new ObjectId(params.userId);
    
    console.log("Removing from favs:", {
      userId: params.userId,
      mediaId: mediaId
    });

    const result = await db.collection('users').updateOne(
      { _id: userObjectId },
      { 
        $pull: { favs: mediaId }  // Remove the string mediaId from favs
      }
    );

    // Get updated state
    const updatedUser = await db.collection('users').findOne({
      _id: userObjectId
    });

    console.log("After remove from favs:", updatedUser?.favs);

    return NextResponse.json({
      success: true,
      message: 'Removed from favs',
      result,
      currentFavs: updatedUser?.favs || []
    });

  } catch (error) {
    console.error("Error removing from favs:", error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
} 