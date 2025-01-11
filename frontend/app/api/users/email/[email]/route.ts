import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { User } from '../../../../../models/User';

export async function GET(
  request: Request,
  { params }: { params: { email: string } }
) {
  try {
    if (!process.env.MONGODB_URI) {
      return NextResponse.json({
        success: false,
        error: 'MongoDB URI is not configured'
      }, { status: 500 });
    }

    // Connect to MongoDB
    if (!mongoose.connections[0].readyState) {
      await mongoose.connect(process.env.MONGODB_URI);
    }

    const user = await User.findOne({ email: params.email });

    console.log("user:", user);
    
    if (!user) {
      return NextResponse.json({
        success: false,
        exists: false,
        error: 'User not found'
      });
    }

    return NextResponse.json({
      success: true,
      exists: true,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        profileImage: user.profileImage,
        occupation: user.occupation,
        phoneNumber: user.phoneNumber,
        birthDay: user.birthDay,
        maritalStatus: user.maritalStatus,
        location: user.location,
        bio: user.bio,
        interests: user.interests,
        milestones: user.milestones,
        familyRole: user.familyRole,
        contributions: user.contributions,
        settings: user.settings
      }
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Server Error'
    }, { status: 500 });
  }
} 