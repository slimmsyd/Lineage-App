import { NextResponse } from 'next/server';
import { MongoClient, ObjectId } from 'mongodb';

// GET endpoint to fetch user's NFTs
export async function GET(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MongoDB URI is not configured');
    }

    const client = await MongoClient.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB - Fetching NFTs');
    const db = client.db();

    // Find all NFTs for this user
    const nfts = await db.collection('nfts')
      .find({
        userId: params.userId
      })
      .sort({ mintedAt: -1 })
      .toArray();

    await client.close();

    return NextResponse.json({
      success: true,
      nfts: nfts.map(nft => ({
        ...nft,
        id: nft._id.toString()
      }))
    });

  } catch (error) {
    console.error('Error fetching NFTs:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch NFTs'
    }, { status: 500 });
  }
}

// POST endpoint to save a new NFT
export async function POST(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MongoDB URI is not configured');
    }

    const body = await request.json();
    const {
      title,
      description,
      mediaUrl,
      mediaType,
      tokenId,
      tokenURI,
      transactionHash,
      arweaveId,
      artifactDate
    } = body;

    const client = await MongoClient.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB - Saving NFT');
    const db = client.db();

    // Save NFT metadata
    const result = await db.collection('nfts').insertOne({
      userId: params.userId,
      title,
      description,
      mediaUrl,
      mediaType,
      tokenId,
      tokenURI,
      transactionHash,
      arweaveId,
      artifactDate,
      mintedAt: new Date(),
      status: 'minted',
      blockchain: 'polygon-amoy',
      storageType: 'arweave'
    });

    await client.close();

    return NextResponse.json({
      success: true,
      nftId: result.insertedId.toString(),
      message: 'NFT saved successfully'
    });

  } catch (error) {
    console.error('Error saving NFT:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to save NFT'
    }, { status: 500 });
  }
} 