import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/app/api/models/User';

export async function PATCH(
  request: Request,
  { params }: { params: { inviterId: string; inviteeId: string } }
) {
  try {
    await dbConnect();
    const { status, transactionHash } = await request.json();

    // Update both users' pending NFT status
    await Promise.all([
      User.updateOne(
        { 
          _id: params.inviterId,
          'pendingRelationshipNFTs.inviterId': params.inviterId,
          'pendingRelationshipNFTs.inviteeId': params.inviteeId
        },
        {
          $set: {
            'pendingRelationshipNFTs.$.status': status,
            'pendingRelationshipNFTs.$.transactionHash': transactionHash
          }
        }
      ),
      User.updateOne(
        {
          _id: params.inviteeId,
          'pendingRelationshipNFTs.inviterId': params.inviterId,
          'pendingRelationshipNFTs.inviteeId': params.inviteeId
        },
        {
          $set: {
            'pendingRelationshipNFTs.$.status': status,
            'pendingRelationshipNFTs.$.transactionHash': transactionHash
          }
        }
      )
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating pending NFT status:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update NFT status' },
      { status: 500 }
    );
  }
} 