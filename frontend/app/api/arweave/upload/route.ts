import { NextResponse } from 'next/server';
import Arweave from 'arweave';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

function loadArweaveWallet() {
  const inlineWallet = process.env.ARWEAVE_WALLET;
  if (inlineWallet) {
    return JSON.parse(inlineWallet);
  }

  const walletPath = process.env.ARWEAVE_WALLET_FILE_PATH || './wallet.json';
  const resolvedPath = path.resolve(walletPath);
  if (!fs.existsSync(resolvedPath)) {
    throw new Error('Arweave wallet is not configured');
  }
  return JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
}

// Initialize Arweave
const arweave = new Arweave({
  host: process.env.NEXT_PUBLIC_ARWEAVE_HOST || 'arweave.net',
  port: Number(process.env.NEXT_PUBLIC_ARWEAVE_PORT) || 443,
  protocol: process.env.NEXT_PUBLIC_ARWEAVE_PROTOCOL || 'https',
});

async function uploadToPinata(file: File | string, isMetadata: boolean = false, options = {}) {
  console.log('\n=== Fallback: Uploading to Pinata ===');
  
  try {
    // Log file details
    if (!isMetadata) {
      console.log('File details:', {
        name: (file as File).name,
        size: (file as File).size,
        type: (file as File).type
      });
    }

    // Verify Pinata credentials
    if (!process.env.PINATA_JWT || !process.env.PINATA_API_KEY || !process.env.PINATA_API_SECRET) {
      throw new Error('Missing Pinata credentials');
    }

    const formData = new FormData();
    
    if (isMetadata) {
      console.log('Preparing metadata upload...');
      const blob = new Blob([file as string], { type: 'application/json' });
      formData.append('file', blob, 'metadata.json');
    } else {
      console.log('Preparing file upload...');
      formData.append('file', file as File);
    }

    // Log FormData contents
    console.log('FormData contents:', {
      metadata: JSON.stringify({
        name: isMetadata ? 'NFT Metadata' : (file as File).name,
        keyvalues: {
          app: 'Kinnected',
          type: isMetadata ? 'metadata' : 'nft-media',
          timestamp: new Date().toISOString(),
          ...options
        }
      }),
      options: JSON.stringify({
        cidVersion: 1,
        wrapWithDirectory: false
      })
    });

    // Make request to Pinata
    console.log('Making request to Pinata...');
    const response = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PINATA_JWT}`,
        'pinata_api_key': process.env.PINATA_API_KEY as string,
        'pinata_secret_api_key': process.env.PINATA_API_SECRET as string
      },
      body: formData
    });

    // Log response status and headers
    console.log('Pinata response:', {
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries())
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorJson;
      try {
        errorJson = JSON.parse(errorText);
      } catch (e) {
        errorJson = null;
      }

      console.error('Pinata error details:', {
        status: response.status,
        statusText: response.statusText,
        errorText,
        errorJson
      });

      throw new Error(`Pinata upload failed: ${
        errorJson?.error?.details || 
        errorJson?.message || 
        errorText || 
        response.statusText
      }`);
    }

    const data = await response.json();
    console.log('✅ Successfully uploaded to Pinata:', data);

    return {
      url: `https://gateway.pinata.cloud/ipfs/${data.IpfsHash}`,
      id: data.IpfsHash,
      timestamp: data.Timestamp,
      size: data.PinSize
    };
  } catch (error: any) {
    // Enhanced error logging
    console.error('❌ Pinata upload failed with details:', {
      error: error.message,
      stack: error.stack,
      cause: error.cause,
      name: error.name
    });

    // Check for specific error conditions
    if (error.message.includes('NetworkError') || error.message.includes('Failed to fetch')) {
      throw new Error('Network error while connecting to Pinata. Please check your internet connection.');
    }
    if (error.message.includes('413')) {
      throw new Error('File too large for Pinata upload. Maximum file size is 100MB.');
    }
    if (error.message.includes('401')) {
      throw new Error('Authentication failed with Pinata. Please check your API credentials.');
    }
    if (error.message.includes('429')) {
      throw new Error('Too many requests to Pinata. Please try again later.');
    }

    // Rethrow with more context
    throw new Error(`Pinata upload failed: ${error.message}. Please ensure your file is valid and try again.`);
  }
}

// Add this function to test Pinata connection
async function testPinataConnection() {
  try {
    const response = await fetch('https://api.pinata.cloud/data/testAuthentication', {
      headers: {
        'Authorization': `Bearer ${process.env.PINATA_JWT}`,
        'pinata_api_key': process.env.PINATA_API_KEY as string,
        'pinata_secret_api_key': process.env.PINATA_API_SECRET as string
      }
    });

    if (!response.ok) {
      throw new Error(`Pinata authentication failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data.message === 'Congratulations! You are communicating with the Pinata API!';
  } catch (error) {
    console.error('Pinata connection test failed:', error);
    return false;
  }
}

export async function POST(request: Request) {
  try {
    // Test Pinata connection first
    console.log('Testing Pinata connection...');
    const pinataConnected = await testPinataConnection();
    if (!pinataConnected) {
      console.error('❌ Pinata connection test failed');
    } else {
      console.log('✅ Pinata connection test successful');
    }

    console.log('\n=== Upload Process Started ===');
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as string;
    const metadata = formData.get('metadata') as string;
    const userId = formData.get('userId') as string;
    const userEmail = formData.get('userEmail') as string;
    const userName = formData.get('userName') as string;

    if (!file && !metadata) {
      throw new Error('No file or metadata provided');
    }

    try {
      console.log('\n=== Arweave Upload Process Started ===');
      let transaction;
      let ardriveFileId;

      // 1. Handle ArDrive Upload (if it's a file)
      if (file) {
        console.log('\n=== ArDrive Upload Process ===');
        console.log('1. Creating temporary file...');
        
        // Create temp file
        const tempFilePath = path.join(process.cwd(), `temp_${Date.now()}_${file.name}`);
        const buffer = await file.arrayBuffer();
        fs.writeFileSync(tempFilePath, new Uint8Array(buffer));
        console.log('✓ Temporary file created:', tempFilePath);

        try {
          console.log('2. Checking ArDrive configuration...');
          if (!process.env.FAMILY_LEGACY_ROOT_FOLDER_ID) {
            throw new Error('ArDrive folder ID not configured');
          }

          console.log('3. Executing ArDrive upload command...');
          const ardriveCommand = `ardrive upload-file --add-ipfs-tag --local-path "${tempFilePath}" --parent-folder-id "${process.env.FAMILY_LEGACY_ROOT_FOLDER_ID}" -w "${process.env.WALLET_PATH}" --content-type "${file.type}"`;
          const ardriveOutput = execSync(ardriveCommand, { encoding: 'utf8' });
          console.log('✓ ArDrive Upload Response:', ardriveOutput);
          
          // Extract file ID from ArDrive response
          ardriveFileId = ardriveOutput.match(/File ID: ([a-zA-Z0-9-]+)/)?.[1];
          console.log('✓ ArDrive File ID:', ardriveFileId);

          // Clean up temp file
          fs.unlinkSync(tempFilePath);
          console.log('✓ Temporary file removed');
        } catch (error) {
          console.error('❌ ArDrive upload failed:', error);
          // Continue with Arweave upload even if ArDrive fails
        }
      }

      // 2. Create Arweave Transaction
      console.log('\n=== Arweave Transaction Process ===');
      console.log('1. Creating transaction...');
      
      if (file) {
        const buffer = await file.arrayBuffer();
        transaction = await arweave.createTransaction({ 
          data: new Uint8Array(buffer)
        });
        
        // Add comprehensive tags for file
        transaction.addTag('App-Name', 'Kinnected');
        transaction.addTag('App-Version', '1.0.0');
        transaction.addTag('Content-Type', file.type);
        transaction.addTag('Type', 'NFT-Media');
        transaction.addTag('User-Id', userId);
        transaction.addTag('User-Email', userEmail);
        transaction.addTag('User-Name', userName);
        transaction.addTag('File-Name', file.name);
        transaction.addTag('File-Size', file.size.toString());
        transaction.addTag('File-Type', file.type);
        transaction.addTag('Timestamp', new Date().toISOString());
        if (ardriveFileId) {
          transaction.addTag('ArDrive-Id', ardriveFileId);
        }
      } else {
        // Handle metadata upload
        transaction = await arweave.createTransaction({
          data: metadata
        });
        
        // Add comprehensive tags for metadata
        transaction.addTag('App-Name', 'Kinnected');
        transaction.addTag('App-Version', '1.0.0');
        transaction.addTag('Content-Type', 'application/json');
        transaction.addTag('Type', 'NFT-Metadata');
        transaction.addTag('User-Id', userId);
        transaction.addTag('User-Email', userEmail);
        transaction.addTag('User-Name', userName);
        transaction.addTag('Timestamp', new Date().toISOString());
      }

      console.log('✓ Transaction created with tags:', transaction.tags);

      // 3. Sign Transaction
      console.log('\n2. Signing transaction...');
      const wallet = loadArweaveWallet();
      await arweave.transactions.sign(transaction, wallet);
      console.log('✓ Transaction signed');

      // 4. Post Transaction
      console.log('\n3. Posting transaction to Arweave...');
      const response = await arweave.transactions.post(transaction);
      console.log('Response status:', response.status);

      if (response.status !== 200 && response.status !== 202) {
        throw new Error(`Failed to post transaction: ${response.statusText}`);
      }

      const arweaveUrl = `https://arweave.net/${transaction.id}`;
      console.log('\n=== Upload Summary ===');
      console.log('✓ Transaction posted successfully:', {
        id: transaction.id,
        url: arweaveUrl,
        viewBlock: `https://viewblock.io/arweave/tx/${transaction.id}`,
        ardriveId: ardriveFileId || 'N/A'
      });
      
      console.log('Metadata uploaded to Arweave:', { 
        tokenURI: arweaveUrl, 
        metadataId: transaction.id,
        transactionId: transaction.id.split('/').pop(), // This is the Arweave TX ID
        viewableAt: `https://viewblock.io/arweave/tx/${transaction.id.split('/').pop()}`
      });
      
      return NextResponse.json({
        success: true,
        arweaveUrl,
        arweaveId: transaction.id,
        ardriveId: ardriveFileId,
        storage: 'arweave',
        viewBlock: `https://viewblock.io/arweave/tx/${transaction.id}`
      });

    } catch (arweaveError) {
      console.error('❌ Arweave upload failed:', arweaveError);
      console.log('Falling back to Pinata...');

      // Fallback to Pinata
      const pinataResult = await uploadToPinata(
        file || metadata,
        !file, // isMetadata if no file
        {
          userId,
          userEmail,
          userName
        }
      );

      return NextResponse.json({
        success: true,
        arweaveUrl: pinataResult.url,
        arweaveId: pinataResult.id,
        storage: 'pinata',
        gateway: 'https://gateway.pinata.cloud',
        timestamp: pinataResult.timestamp,
        size: pinataResult.size
      });
    }

  } catch (error: any) {
    console.error('\n❌ All Upload Attempts Failed');
    console.error('Error details:', error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
} 