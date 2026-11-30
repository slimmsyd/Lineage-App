import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/app/api/models/User';

export async function GET(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    await dbConnect();
    const user = await User.findById(params.userId)
      .populate('pendingRelationshipNFTs.inviterId', 'name email')
      .populate('pendingRelationshipNFTs.inviteeId', 'name email');

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Only return pending_mint status NFTs
    const pendingNFTs = user.pendingRelationshipNFTs.filter(
      nft => nft.status === 'pending_mint'
    );

    return NextResponse.json({
      success: true,
      pendingNFTs
    });
  } catch (error) {
    console.error('Error fetching pending NFTs:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch pending NFTs' },
      { status: 500 }
    );
  }
} 