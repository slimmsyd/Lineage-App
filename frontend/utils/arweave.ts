import Arweave from 'arweave';

// Initialize Arweave (for querying only)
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

// Function to upload file to Arweave via API
export async function uploadFileToArweave(file: File, isPreview: boolean = false): Promise<{ arweaveUrl: string; arweaveId: string; storage: 'arweave' | 'pinata' }> {
  try {
    console.log(`📤 Uploading ${isPreview ? 'preview' : 'main'} file to Arweave:`, {
      name: file.name,
      type: file.type,
      size: file.size,
      isPreview
    });

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', isPreview ? 'preview' : 'main');

    // Get user info from session if available
    let userInfo = {};
    try {
      const session = await fetch('/api/auth/session').then(res => res.json());
      if (session?.user) {
        userInfo = {
          userId: session.user.id,
          userEmail: session.user.email,
          userName: session.user.name
        };
      }
    } catch (error) {
      console.warn('Could not fetch user session:', error);
    }

    // Add user info to formData if available
    Object.entries(userInfo).forEach(([key, value]) => {
      if (value) formData.append(key, value as string);
    });

    const response = await fetch('/api/arweave/upload', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to upload to Arweave');
    }

    const data = await response.json();
    console.log(`✅ ${isPreview ? 'Preview' : 'Main'} file uploaded:`, data);
    return {
      arweaveUrl: data.arweaveUrl,
      arweaveId: data.arweaveId,
      storage: data.storage
    };
  } catch (error: any) {
    console.error(`❌ Failed to upload ${isPreview ? 'preview' : 'main'} file:`, error);
    throw new Error(`Failed to upload to Arweave: ${error.message}`);
  }
}

// Function to upload metadata to Arweave via API
export async function uploadMetadataToArweave(metadata: any): Promise<{ arweaveUrl: string; arweaveId: string }> {
  try {
    console.log('📤 Uploading metadata to Arweave');
    
    const formData = new FormData();
    formData.append('metadata', JSON.stringify(metadata));
    formData.append('type', 'metadata');

    // Get user info from session if available
    try {
      const session = await fetch('/api/auth/session').then(res => res.json());
      if (session?.user) {
        formData.append('userId', session.user.id);
        formData.append('userEmail', session.user.email);
        formData.append('userName', session.user.name);
      }
    } catch (error) {
      console.warn('Could not fetch user session:', error);
    }

    const response = await fetch('/api/arweave/upload', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to upload metadata to Arweave');
    }

    const data = await response.json();
    console.log('✅ Metadata uploaded to Arweave:', data);
    return {
      arweaveUrl: data.arweaveUrl,
      arweaveId: data.arweaveId
    };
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