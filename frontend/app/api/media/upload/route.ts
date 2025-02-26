import { NextResponse } from 'next/server';
import { getMediaModel } from '@/app/api/models/Media';
import mongoose, { Document } from 'mongoose';
import { MongoClient, GridFSBucket } from 'mongodb';
import { Readable } from 'stream';
import Arweave from 'arweave';

interface IMediaDocument extends Document {
  _id: mongoose.Types.ObjectId;
  workspaceId: mongoose.Types.ObjectId;
  uploaderId: mongoose.Types.ObjectId;
  fileName: string;
  fileType: string;
  fileSize: number;
  contentType: string;
  status: string;
  arweaveId: string;
  arweaveUrl: string;
  metadata: any;
  visibility: string;
}

// Helper function to convert Buffer to Readable Stream
function bufferToStream(buffer: Buffer) {
  return new Readable({
    read() {
      this.push(buffer);
      this.push(null);
    }
  });
}

// Helper function to upload to Pinata
async function uploadToPinata(file: File | Uint8Array, metadata: any) {
  console.log('\n=== Fallback: Uploading to Pinata ===');
  console.log('📦 File details:', {
    name: metadata.fileName,
    type: metadata.contentType,
    size: file instanceof File ? file.size : (file as Uint8Array).length
  });
  
  try {
    // Verify Pinata credentials
    if (!process.env.PINATA_JWT || !process.env.PINATA_API_KEY || !process.env.PINATA_API_SECRET) {
      throw new Error('Missing Pinata credentials');
    }
    console.log('✓ Pinata credentials verified');

    const formData = new FormData();
    
    if (file instanceof File) {
      formData.append('file', file);
    } else {
      const blob = new Blob([file], { type: metadata.contentType || 'application/octet-stream' });
      formData.append('file', blob, metadata.fileName || 'file');
    }
    console.log('✓ File prepared for upload');

    // Add Pinata metadata with limited key-value pairs
    const pinataMetadata = {
      name: metadata.fileName || 'Uploaded File',
      keyvalues: {
        userId: metadata.userId,
        workspaceId: metadata.workspaceId,
        contentType: metadata.contentType,
        fileType: metadata.fileType,
        uploadedAt: new Date().toISOString(),
        fileName: metadata.fileName,
        fileSize: file instanceof File ? file.size.toString() : (file as Uint8Array).length.toString(),
        visibility: metadata.visibility || 'workspace-only',
        storage: 'pinata'
      }
    };
    formData.append('pinataMetadata', JSON.stringify(pinataMetadata));
    console.log('✓ Pinata metadata prepared:', pinataMetadata);

    // Make request to Pinata
    console.log('📡 Making request to Pinata...');
    const response = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PINATA_JWT}`,
        'pinata_api_key': process.env.PINATA_API_KEY as string,
        'pinata_secret_api_key': process.env.PINATA_API_SECRET as string
      },
      body: formData
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Pinata upload failed: ${errorText}`);
    }

    const data = await response.json();
    console.log('✅ Successfully uploaded to Pinata:', {
      IpfsHash: data.IpfsHash,
      PinSize: data.PinSize,
      Timestamp: data.Timestamp
    });

    return {
      url: `https://gateway.pinata.cloud/ipfs/${data.IpfsHash}`,
      id: data.IpfsHash,
      storage: 'pinata'
    };
  } catch (error: any) {
    console.error('❌ Pinata upload failed:', error);
    throw error;
  }
}

export async function POST(request: Request) {
  console.log('\n🚀 === Starting Media Upload Process ===');
  
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MongoDB URI is not configured');
    }
    console.log('✓ MongoDB URI verified');

    // Parse the form data
    console.log('📝 Parsing form data...');
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string;
    const workspaceId = formData.get('workspaceId') as string;
    const contentType = formData.get('contentType') as string;
    const metadataStr = formData.get('metadata') as string;
    const metadata = metadataStr ? JSON.parse(metadataStr) : {};

    console.log('📦 Upload request details:', {
      fileName: file?.name,
      fileSize: file?.size,
      fileType: file?.type,
      userId,
      workspaceId,
      contentType
    });

    if (!file || !userId || !workspaceId) {
      console.error('❌ Missing required fields');
      return NextResponse.json({
        success: false,
        error: 'File, userId, and workspaceId are required'
      }, { status: 400 });
    }

    // Convert File to Buffer
    console.log('🔄 Converting file to buffer...');
    const buffer = Buffer.from(await file.arrayBuffer());
    console.log('✓ File converted to buffer:', {
      bufferSize: buffer.length,
      originalSize: file.size
    });

    // 1. Store in MongoDB GridFS
    console.log('\n📁 === MongoDB GridFS Storage ===');
    console.log('1. Connecting to MongoDB...');
    const client = await MongoClient.connect(process.env.MONGODB_URI);
    const db = client.db();
    console.log('✓ Connected to MongoDB');

    const bucket = new GridFSBucket(db, {
      bucketName: 'media'
    });
    console.log('✓ GridFS bucket created');

    // Create upload stream
    console.log('2. Creating upload stream...');
    const uploadStream = bucket.openUploadStream(file.name, {
      metadata: {
        userId,
        workspaceId,
        contentType,
        originalName: file.name,
        fileType: file.type,
        size: file.size,
        uploadDate: new Date(),
        ...metadata
      }
    });
    console.log('✓ Upload stream created');

    // Upload file to GridFS
    console.log('3. Uploading file to GridFS...');
    await new Promise((resolve, reject) => {
      const readStream = bufferToStream(buffer);
      readStream
        .pipe(uploadStream)
        .on('error', (error) => {
          console.error('❌ GridFS upload error:', error);
          reject(error);
        })
        .on('finish', () => {
          console.log('✓ File uploaded to GridFS successfully');
          resolve(null);
        });
    });

    // Get the file info from GridFS
    console.log('4. Retrieving file info from GridFS...');
    const fileInfo = await db.collection('media.files')
      .findOne({ _id: uploadStream.id });
    console.log('✓ File info retrieved:', {
      id: uploadStream.id.toString(),
      filename: fileInfo?.filename,
      size: fileInfo?.length,
      uploadDate: fileInfo?.uploadDate
    });

    // 2. Try Arweave first, then fallback to Pinata if it fails
    console.log('\n🌐 === Permanent Storage Process ===');
    let permanentStorage = null;
    
    try {
      // Initialize Arweave
      console.log('1. Initializing Arweave...');
      const arweave = Arweave.init({
        host: process.env.NEXT_PUBLIC_ARWEAVE_HOST || 'arweave.net',
        port: Number(process.env.NEXT_PUBLIC_ARWEAVE_PORT) || 443,
        protocol: process.env.NEXT_PUBLIC_ARWEAVE_PROTOCOL || 'https',
      });
      console.log('✓ Arweave initialized');

      // Create Arweave transaction
      console.log('2. Creating Arweave transaction...');
      const transaction = await arweave.createTransaction({ 
        data: new Uint8Array(buffer)
      });
      console.log('✓ Transaction created');

      // Add tags
      console.log('3. Adding transaction tags...');
      transaction.addTag('App-Name', 'Kinnected');
      transaction.addTag('Content-Type', file.type);
      transaction.addTag('User-Id', userId);
      transaction.addTag('Workspace-Id', workspaceId);
      transaction.addTag('File-Name', file.name);
      transaction.addTag('File-Size', file.size.toString());
      transaction.addTag('MongoDB-Id', uploadStream.id.toString());

      // Add metadata tags
      Object.entries(metadata).forEach(([key, value]) => {
        if (typeof value === 'string') {
          transaction.addTag(`Metadata-${key}`, value);
        } else if (value instanceof Date) {
          transaction.addTag(`Metadata-${key}`, value.toISOString());
        } else if (Array.isArray(value)) {
          transaction.addTag(`Metadata-${key}`, JSON.stringify(value));
        }
      });
      console.log('✓ Tags added to transaction');

      // Sign and post transaction
      console.log('4. Signing and posting transaction...');
      const wallet = JSON.parse(process.env.ARWEAVE_WALLET!);
      await arweave.transactions.sign(transaction, wallet);
      await arweave.transactions.post(transaction);
      console.log('✓ Transaction signed and posted');

      permanentStorage = {
        url: `https://arweave.net/${transaction.id}`,
        id: transaction.id,
        storage: 'arweave'
      };
      console.log('✅ Arweave upload successful:', permanentStorage);
    } catch (arweaveError) {
      console.error('❌ Arweave upload failed:', arweaveError);
      console.log('↪️ Falling back to Pinata...');

      try {
        // Try Pinata as fallback
        permanentStorage = await uploadToPinata(file, {
          fileName: file.name,
          contentType: file.type,
          userId,
          workspaceId,
          ...metadata
        });
        console.log('✅ Successfully uploaded to Pinata as fallback');
      } catch (pinataError) {
        console.error('❌ Pinata fallback failed:', pinataError);
        console.log('⚠️ Continuing with MongoDB storage only');
      }
    }

    // 3. Create Media document
    console.log('\n📝 === Creating Media Document ===');
    console.log('1. Getting Media model...');
    const Media = await getMediaModel();
    console.log('✓ Media model retrieved');

    console.log('2. Creating media document...');
    const mediaDoc = await Media.create({
      workspaceId: new mongoose.Types.ObjectId(workspaceId),
      uploaderId: new mongoose.Types.ObjectId(userId),
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      contentType,
      status: permanentStorage ? 'completed' : 'processing',
      // Only set arweave fields if we have arweave storage
      ...(permanentStorage?.storage === 'arweave' ? {
        arweaveId: permanentStorage.id,
        arweaveUrl: permanentStorage.url
      } : {
        arweaveId: null,
        arweaveUrl: null
      }),
      metadata: {
        ...metadata,
        mongoFileId: uploadStream.id.toString(),
        // Set Pinata details only if we have Pinata storage
        ...(permanentStorage?.storage === 'pinata' ? {
          pinataHash: permanentStorage.id,
          pinataUrl: permanentStorage.url
        } : {
          pinataHash: null,
          pinataUrl: null
        }),
        storage: permanentStorage?.storage || 'mongodb',
        // Use the best available URL for rendering
        renderUrl: permanentStorage?.url || `${process.env.NEXT_PUBLIC_API_URL}/api/media/files/${uploadStream.id.toString()}`
      },
      visibility: 'workspace-only'
    }) as IMediaDocument;

    console.log('✓ Media document created:', {
      id: mediaDoc._id.toString(),
      storage: permanentStorage?.storage || 'mongodb',
      renderUrl: mediaDoc.metadata.renderUrl
    });

    // Close MongoDB connection
    await client.close();
    console.log('✓ MongoDB connection closed');

    console.log('\n✅ === Upload Process Complete ===');
    return NextResponse.json({
      success: true,
      mediaId: mediaDoc._id.toString(),
      fileId: uploadStream.id.toString(),
      arweaveId: permanentStorage?.storage === 'arweave' ? permanentStorage.id : '',
      arweaveUrl: permanentStorage?.storage === 'arweave' ? permanentStorage.url : '',
      pinataHash: permanentStorage?.storage === 'pinata' ? permanentStorage.id : '',
      pinataUrl: permanentStorage?.storage === 'pinata' ? permanentStorage.url : '',
      storage: permanentStorage?.storage || 'mongodb',
      metadata: fileInfo?.metadata
    });

  } catch (error) {
    console.error('\n❌ === Upload Process Failed ===');
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to upload media'
    }, { status: 500 });
  }
} 