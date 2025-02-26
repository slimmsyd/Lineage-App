import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/app/api/models/User';
import Media from '@/app/api/models/Media';
import mongoose from 'mongoose';
import { Document } from 'mongoose';
import { IUser } from '@/app/api/models/User';

// Get user's favorites
export async function GET(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    await dbConnect();
    
    // console.log("🔍 Fetching favorites for user:", params.userId);

    // First get the raw user to verify the favorites array
    const rawUser = await User.findById(params.userId);
    // console.log("Raw user favorites:", {
    //   favoritesExists: !!rawUser?.favorites,
    //   favoritesIsArray: Array.isArray(rawUser?.favorites),
    //   rawFavorites: rawUser?.favorites,
    //   favoritesCount: rawUser?.favorites?.length || 0
    // });

    // Then try to populate with explicit options and convert to object
    const user = await User.findById(params.userId)
      .populate({
        path: 'favorites',
        model: 'Media',
        select: 'url filename contentType uploadDate metadata',
        options: { strictPopulate: false }
      })
      .lean();  // Convert to plain object

    if (!user) {
      console.log("❌ User not found");
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // console.log("📝 User data:", {
    //   id: user._id,
    //   hasFavorites: Array.isArray(user.favorites),
    //   favoritesCount: user.favorites?.length || 0,
    //   favorites: user.favorites
    // });

    return NextResponse.json({
      success: true,
      favorites: user.favorites || []
    });
  } catch (error) {
    console.error('❌ Error fetching favorites:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch favorites' },
      { status: 500 }
    );
  }
}

// Toggle favorite status
export async function POST(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    await dbConnect();
    const { mediaId } = await request.json();
    console.log("🔍 Processing favorite toggle:", {
      userId: params.userId,
      mediaId: mediaId
    });

    // Verify that the media exists
    const media = await Media.findById(mediaId);
    if (!media) {
      console.log("❌ Media not found:", mediaId);
      return NextResponse.json(
        { success: false, error: 'Media not found' },
        { status: 404 }
      );
    }
    console.log("✅ Media found:", {
      mediaId: media._id,
      filename: media.fileName
    });

    let user = await User.findById(params.userId).select('+favorites').lean();
    if (!user) {
      console.log("❌ User not found:", params.userId);
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }
    console.log("✅ User found:", {
      userId: user._id,
      currentFavorites: user.favorites?.length || 0,
      favoritesArray: user.favorites
    });

    const mediaObjectId = new mongoose.Types.ObjectId(mediaId);

    // console.log("Attempting to initialize favorites and add media...");
    
    // First ensure favorites exists and add the media ID
    const result = await User.findByIdAndUpdate(
      params.userId,
      [
        {
          $set: {
            favorites: {
              $cond: {
                if: { $eq: [{ $type: "$favorites" }, "missing"] },
                then: [mediaObjectId],
                else: { $concatArrays: ["$favorites", [mediaObjectId]] }
              }
            }
          }
        }
      ],
      { new: true }
    );
    
    // console.log("Update result:", {
    //   _id: result?._id,
    //   favorites: result?.favorites,
    //   favoritesCount: result?.favorites?.length || 0
    // });

    return NextResponse.json({
      success: true,
      isFavorited: true,
      favoritesCount: result?.favorites?.length || 0,
      favorites: result?.favorites || []
    });
  } catch (error) {
    console.error("❌ Error in favorite toggle:", error);
    return NextResponse.json(
      { success: false, error: 'Failed to toggle favorite' },
      { status: 500 }
    );
  }
} 