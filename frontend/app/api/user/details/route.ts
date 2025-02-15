import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import clientPromise from '@/lib/mongodb';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401 }
      );
    }

    const client = await clientPromise;
    const db = client.db("lineage");
    
    // Fetch user data from MongoDB
    const user = await db.collection("users").findOne(
      { email: session.user.email },
      {
        projection: {
          _id: 1,
          name: 1,
          email: 1,
          profileImage: 1,
          rewardPoints: 1,
          role: 1,
          workspaces: 1,
          bio: 1,
          phoneNumber: 1,
          address: 1,
          createdAt: 1,
          updatedAt: 1,
          familyRole: 1,
          primaryWallet: 1
        }
      }
    );

    if (!user) {
      return new NextResponse(
        JSON.stringify({ error: 'User not found in database' }),
        { status: 404 }
      );
    }

    // Return formatted user data
    const userData = {
      id: user._id.toString(),
      name: user.name || session.user.name || '',
      email: user.email,
      avatar: user.profileImage || session.user.image || '/dashboard/avatar.jpeg',
      rewardPoints: user.rewardPoints || 0,
      role: user.role || 'member',
      familyRole: user.familyRole || 'Member',
      workspaces: user.workspaces || [],
      bio: user.bio || '',
      phoneNumber: user.phoneNumber || '',
      address: user.address || '',
      createdAt: user.createdAt || new Date(),
      updatedAt: user.updatedAt || new Date(),
      primaryWallet: user.primaryWallet || null
    };

    console.log("User details in the route.ts file:", userData);

    return NextResponse.json(userData);
  } catch (error) {
    console.error('Error fetching user details:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500 }
    );
  }
} 