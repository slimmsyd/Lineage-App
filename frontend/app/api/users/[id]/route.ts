import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import User from '../../../../models/User';
import { inscribeToArweave } from '../../../../utils/arweave';

interface UpdateQuery {
  name?: any;
  occupation?: any;
  email?: any;
  phoneNumber?: any;
  birthDay?: any;
  maritalStatus?: any;
  location?: any;
  bio?: any;
  familyRole?: any;
  interests?: any;
  contributions?: any;
  settings?: any;
  profileImage?: any;
  milestones?: Array<{
    _id: string;
    date: string;
    title: string;
    description: string;
  }>;
}

interface Milestone {
  date: string;
  title: string;
  description: string;
  _id?: string;
}

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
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

    const user = await User.findById(params.id);

    if (!user) {
      return NextResponse.json({
        success: false,
        error: 'User not found'
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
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

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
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

    const body = await request.json();

    // Prepare the base update query without milestones
    const updateQuery: UpdateQuery = {
      name: body.name,
      occupation: body.occupation,
      email: body.email,
      phoneNumber: body.phoneNumber,
      birthDay: body.birthDay,
      maritalStatus: body.maritalStatus,
      location: body.location,
      bio: body.bio,
      familyRole: body.familyRole,
      interests: body.interests,
      contributions: body.contributions,
      settings: body.settings,
      profileImage: body.profileImage
    };

    let updateOperation;
    let arweaveTransaction = null;

    // Handle milestones update
    if (body.milestones) {
      if (body.isAddingMilestone) {
        const newMilestone = body.milestones[body.milestones.length - 1];
        const milestoneDate = new Date(newMilestone.date);
        updateOperation = {
          $set: updateQuery,
          $push: {
            milestones: {
              date: milestoneDate,
              title: newMilestone.title,
              description: newMilestone.description
            }
          }
        };

        // Inscribe new milestone to Arweave
        try {
          arweaveTransaction = await inscribeToArweave({
            type: 'milestone',
            userId: params.id,
            milestone: {
              date: milestoneDate,
              title: newMilestone.title,
              description: newMilestone.description
            },
            timestamp: new Date().toISOString()
          });
        } catch (error) {
          console.error('Arweave inscription error:', error);
          // Continue with MongoDB update even if Arweave fails
        }
      } else {
        const formattedMilestones = body.milestones.map((milestone: Milestone) => ({
          date: new Date(milestone.date),
          title: milestone.title,
          description: milestone.description
        }));
        updateOperation = {
          $set: {
            ...updateQuery,
            milestones: formattedMilestones
          }
        };

        // Inscribe updated milestones to Arweave
        try {
          arweaveTransaction = await inscribeToArweave({
            type: 'milestones_update',
            userId: params.id,
            milestones: formattedMilestones,
            timestamp: new Date().toISOString()
          });
        } catch (error) {
          console.error('Arweave inscription error:', error);
          // Continue with MongoDB update even if Arweave fails
        }
      }
    } else {
      updateOperation = { $set: updateQuery };
      
      // Inscribe user update to Arweave
      try {
        arweaveTransaction = await inscribeToArweave({
          type: 'user_update',
          userId: params.id,
          updates: updateQuery,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('Arweave inscription error:', error);
        // Continue with MongoDB update even if Arweave fails
      }
    }

    const user = await User.findByIdAndUpdate(
      params.id,
      updateOperation,
      { new: true, runValidators: true }
    );

    if (!user) {
      return NextResponse.json({
        success: false,
        error: 'User not found'
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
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
      },
      arweaveTransaction: arweaveTransaction
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Server Error'
    }, { status: 500 });
  }
} 