import Arweave from 'arweave';

// Initialize Arweave
const arweave = new Arweave({
  host: process.env.NEXT_PUBLIC_ARWEAVE_HOST || 'arweave.net',
  port: Number(process.env.NEXT_PUBLIC_ARWEAVE_PORT) || 443,
  protocol: process.env.NEXT_PUBLIC_ARWEAVE_PROTOCOL || 'https',
});

interface ArDriveResponse {
  entityId: string;
  entityName: string;
  metadataTxId: string;
  type: string;
}

// Add the missing fetchArweaveData function
export async function fetchArweaveData(query: string) {
  try {
    const response = await fetch('https://arweave.net/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching Arweave data:', error);
    throw error;
  }
}

export async function createArDrive(driveName: string): Promise<ArDriveResponse> {
  try {
    const response = await fetch('/api/ardrive/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ driveName }),
    });

    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.error || 'Failed to create ArDrive drive');
    }

    return data.drive;
  } catch (error) {
    console.error('Error creating ArDrive:', error);
    throw new Error('Failed to create ArDrive drive');
  }
}

// Function to upload file to Arweave
export async function uploadFileToArweave(file: File): Promise<string> {
  try {
    console.log('📤 Uploading file to Arweave:', {
      name: file.name,
      type: file.type,
      size: file.size
    });

    // Convert file to buffer
    const buffer = await file.arrayBuffer();
    const transaction = await arweave.createTransaction({ data: buffer });
    
    // Add file metadata tags
    transaction.addTag('Content-Type', file.type);
    transaction.addTag('App-Name', 'Lineage-NFT');
    transaction.addTag('Type', 'NFT-Media');

    // Sign and post the transaction
    await arweave.transactions.sign(transaction);
    const response = await arweave.transactions.post(transaction);

    if (response.status !== 200 && response.status !== 202) {
      throw new Error(`Failed to upload to Arweave: ${response.statusText}`);
    }

    const arweaveUrl = `https://arweave.net/${transaction.id}`;
    console.log('✅ File uploaded to Arweave:', arweaveUrl);
    return arweaveUrl;
  } catch (error: any) {
    console.error('❌ Error uploading to Arweave:', error);
    throw new Error(`Failed to upload to Arweave: ${error.message}`);
  }
}

// Function to upload metadata to Arweave
export async function uploadMetadataToArweave(metadata: any): Promise<string> {
  try {
    console.log('📤 Uploading metadata to Arweave');
    
    const transaction = await arweave.createTransaction({
      data: JSON.stringify(metadata)
    });

    transaction.addTag('Content-Type', 'application/json');
    transaction.addTag('App-Name', 'Lineage-NFT');
    transaction.addTag('Type', 'NFT-Metadata');

    await arweave.transactions.sign(transaction);
    const response = await arweave.transactions.post(transaction);

    if (response.status !== 200 && response.status !== 202) {
      throw new Error(`Failed to upload metadata: ${response.statusText}`);
    }

    const arweaveUrl = `https://arweave.net/${transaction.id}`;
    console.log('✅ Metadata uploaded to Arweave:', arweaveUrl);
    return arweaveUrl;
  } catch (error: any) {
    console.error('❌ Error uploading metadata:', error);
    throw new Error(`Failed to upload metadata: ${error.message}`);
  }
}

// Helper function to convert Arweave transaction ID to URL
export function arweaveIdToUrl(id: string): string {
  if (!id) return '';
  return `https://arweave.net/${id}`;
}

// Keep other frontend-specific Arweave functions here 