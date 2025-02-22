import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/app/api/models/User';
import RelationshipRequest from '@/app/api/models/RelationshipRequest';

export async function POST(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    await dbConnect();
    const { toUserId, relationship } = await request.json();
    
    // Create relationship request
    const relationshipRequest = await RelationshipRequest.create({
      fromUserId: params.userId,
      toUserId,
      relationship,
      status: 'pending',
      createdAt: new Date()
    });

    return NextResponse.json({ success: true, request: relationshipRequest });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
} 