import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/app/api/models/User';
import RelationshipRequest from '@/app/api/models/RelationshipRequest';

function getInverseRelationship(relationship: string): string {
  const inverseMap: Record<string, string> = {
    'mother': 'child',
    'father': 'child',
    'child': 'parent',
    'son': 'parent',
    'daughter': 'parent',
    'spouse': 'spouse',
    'brother': 'brother',
    'sister': 'sister',
    'sibling': 'sibling',
    'cousin': 'cousin',
    'aunt': 'niece/nephew',
    'uncle': 'niece/nephew',
    'niece': 'aunt/uncle',
    'nephew': 'aunt/uncle',
    'grandfather': 'grandchild',
    'grandmother': 'grandchild',
    'grandson': 'grandparent',
    'granddaughter': 'grandparent'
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
    
    console.log('Processing relationship request:', { requestId, accept });
    
    const relationshipRequest = await RelationshipRequest.findById(requestId)
      .populate('fromUserId', 'name email')
      .populate('toUserId', 'name email');

    if (!relationshipRequest) {
      console.log('Request not found:', requestId);
      return NextResponse.json(
        { success: false, error: 'Request not found' },
        { status: 404 }
      );
    }

    console.log('Found relationship request:', {
      from: relationshipRequest.fromUserId,
      to: relationshipRequest.toUserId,
      requestedRelationship: relationshipRequest.relationship
    });

    if (accept) {
      // Update both users' family connections
      const [fromUser, toUser] = await Promise.all([
        User.findById(relationshipRequest.fromUserId),
        User.findById(relationshipRequest.toUserId)
      ]);

      if (!fromUser || !toUser) {
        console.error('One or both users not found:', {
          fromUserId: relationshipRequest.fromUserId,
          toUserId: relationshipRequest.toUserId
        });
        return NextResponse.json(
          { success: false, error: 'User not found' },
          { status: 404 }
        );
      }

      // Log existing connections
      console.log('Current connections:', {
        fromUser: {
          name: fromUser.name,
          connections: fromUser.familyConnections
        },
        toUser: {
          name: toUser.name,
          connections: toUser.familyConnections
        }
      });

      const inverseRelationship = getInverseRelationship(relationshipRequest.relationship);

      // Add new connections
      fromUser.familyConnections.push({
        relatedUserId: toUser._id,
        relationship: relationshipRequest.relationship,
        confirmed: true
      });

      toUser.familyConnections.push({
        relatedUserId: fromUser._id,
        relationship: inverseRelationship,
        confirmed: true
      });

      console.log('Setting new relationships:', {
        fromUser: {
          name: fromUser.name,
          email: fromUser.email,
          newRelationship: relationshipRequest.relationship,
          allConnections: fromUser.familyConnections
        },
        toUser: {
          name: toUser.name,
          email: toUser.email,
          newRelationship: inverseRelationship,
          allConnections: toUser.familyConnections
        }
      });

      await Promise.all([
        fromUser.save(),
        toUser.save()
      ]);

      console.log('Successfully updated relationships');
    } else {
      console.log('Request rejected:', requestId);
    }

    // Delete the request
    await RelationshipRequest.findByIdAndDelete(requestId);
    console.log('Deleted request:', requestId);

    return NextResponse.json({ 
      success: true,
      message: accept ? 'Relationship established' : 'Request rejected'
    });
  } catch (error: any) {
    console.error('Error in relationship response:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
} 