import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import User from '@/app/api/models/User';
import { getContract } from '@/utils/contract';

export async function GET(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await User.findById(params.userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get user's primary wallet
    // @ts-ignore
    const validatorWallet = user.primaryWallet;
    if (!validatorWallet) {
      return NextResponse.json({ 
        success: true, 
        requests: [] 
      });
    }

    // Get MultiSigLineage contract
    const contract = await getContract('MultiSigLineage');
    
    // Get all NFT requests that need validation
    // Note: You'll need to add this function to your contract
    const requests = await contract.getPendingValidations(validatorWallet);
    
    return NextResponse.json({
      success: true,
      requests: requests.map((req: any) => ({
        requestId: req.requestId.toString(),
        nftTitle: req.title,
        creatorAddress: req.creator,
        creatorName: req.creatorName,
        status: 'pending',
        timestamp: new Date(req.timestamp * 1000)
      }))
    });
  } catch (error: any) {
    console.error('Error fetching NFT validation requests:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { userId: string; requestId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // @ts-ignore
    const { status } = await request.json();
    const user = await User.findById(params.userId);
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Update the validation request status
    // @ts-ignore
    const request = user.nftValidationRequests.find(
      (req: any) => req.requestId === params.requestId
    );

    if (request) {
      request.status = status;
      await user.save();
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error updating NFT validation status:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
} 