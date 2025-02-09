import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/app/api/models/User';
import RelationshipRequest from '@/app/api/models/RelationshipRequest';

function getInverseRelationship(relationship: string): string {
  const inverseMap: Record<string, string> = {
    'mother': 'son',
    'father': 'son',
    'son': 'parent',
    'daughter': 'parent',
    'spouse': 'spouse',
    'brother': 'brother',
    'sister': 'sister',
    'cousin': 'cousin',
    'aunt': 'niece',
    'uncle': 'nephew',
    'niece': 'aunt',
    'nephew': 'uncle',
    'grandfather': 'grandson',
    'grandmother': 'granddaughter',
    'grandson': 'grandfather',
    'granddaughter': 'grandmother'
  };
  return inverseMap[relationship] || relationship;
}

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();
    const { requestId, accept } = await request.json();
    
    const relationshipRequest = await RelationshipRequest.findById(requestId);
    if (!relationshipRequest) {
      return NextResponse.json(
        { success: false, error: 'Request not found' },
        { status: 404 }
      );
    }

    if (accept) {
      // Update both users' family connections
      const [fromUser, toUser] = await Promise.all([
        User.findById(relationshipRequest.fromUserId),
        User.findById(relationshipRequest.toUserId)
      ]);

      if (!fromUser || !toUser) {
        return NextResponse.json(
          { success: false, error: 'User not found' },
          { status: 404 }
        );
      }

      // Add connections for both users
      fromUser.familyConnections.push({
        relatedUserId: toUser._id,
        relationship: relationshipRequest.relationship,
        confirmed: true
      });

      toUser.familyConnections.push({
        relatedUserId: fromUser._id,
        relationship: getInverseRelationship(relationshipRequest.relationship),
        confirmed: true
      });

      await Promise.all([
        fromUser.save(),
        toUser.save()
      ]);
    }

    // Update request status
    relationshipRequest.status = accept ? 'accepted' : 'rejected';
    await relationshipRequest.save();

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
} 