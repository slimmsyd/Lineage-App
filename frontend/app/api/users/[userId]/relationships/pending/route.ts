import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import RelationshipRequest from '@/app/api/models/RelationshipRequest';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();
    
    const requests = await RelationshipRequest.find({
      toUserId: params.id,
      status: 'pending'
    }).populate('fromUserId', 'name');

    const formattedRequests = requests.map(req => ({
      _id: req._id,
      fromUserId: req.fromUserId._id,
      fromUserName: req.fromUserId.name,
      relationship: req.relationship,
      timestamp: req.createdAt
    }));

    return NextResponse.json({ 
      success: true, 
      requests: formattedRequests 
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
} 