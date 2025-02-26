import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

// Test update - just set a simple field
export async function POST(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    // Get MongoDB client
    const client = await clientPromise;
    const db = client.db();
    console.log('Connected to MongoDB');

    // First get current user state
    const beforeUser = await db.collection('users').findOne({
      _id: params.userId
    });
    console.log("Before update:", {
      userId: params.userId,
      user: beforeUser
    });

    // Try a simple update
    const result = await db.collection('users').updateOne(
      { _id: params.userId },
      { 
        $set: { 
          bio: "Test bio " + new Date().toISOString()
        } 
      }
    );

    // Get updated state
    const updatedUser = await db.collection('users').findOne({
      _id: params.userId
    });

    console.log("After update:", {
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
      newUser: updatedUser
    });

    return NextResponse.json({
      success: true,
      before: beforeUser,
      after: updatedUser
    });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json({ success: false, error: String(error) });
  }
}

// List favs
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

    return NextResponse.json({
      success: true,
      favs: user?.favs || []
    });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json({ success: false, error: String(error) });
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

    // Convert string ID to ObjectId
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

    // Update directly with MongoDB
    const result = await db.collection('users').updateOne(
      { _id: userObjectId },
      { 
        $push: { favs: "HELLO" }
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
      before: user?.favs,
      after: updatedUser?.favs,
      updateResult: result
    });

  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ 
      success: false, 
      error: String(error)
    });
  }
}

// Remove from favs
export async function DELETE(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    const client = await clientPromise;
    const db = client.db();
    const { mediaId } = await request.json();
    
    console.log("DELETE - Removing:", {
      userId: params.userId,
      mediaId
    });

    const result = await db.collection('users').updateOne(
      { _id: params.userId },
      { 
        $pull: { 
          favs: mediaId 
        } 
      }
    );

    // Get updated state
    const updatedUser = await db.collection('users').findOne({
      _id: params.userId
    });

    console.log("After remove favs:", updatedUser?.favs);

    return NextResponse.json({
      success: true,
      favs: updatedUser?.favs || []
    });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json({ success: false, error: String(error) });
  }
} 