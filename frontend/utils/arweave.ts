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

// Keep other frontend-specific Arweave functions here 