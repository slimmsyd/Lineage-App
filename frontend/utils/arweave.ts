import Arweave from 'arweave';
import Media from '@/app/api/models/Media';
import Workspace from '@/app/api/models/Workspace';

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

interface UploadResult {
  arweaveUrl: string;
  arweaveId: string;
  storage: 'arweave' | 'pinata';
  mediaId?: string;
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
export async function uploadFileToArweave(
  file: File, 
  workspaceId: string,
  metadata: any,
  isPreview: boolean = false
): Promise<UploadResult> {
  try {
    console.log(`📤 Uploading ${isPreview ? 'preview' : 'main'} file to Arweave:`, {
      name: file.name,
      type: file.type,
      size: file.size,
      workspaceId,
      isPreview
    });

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', isPreview ? 'preview' : 'main');
    formData.append('workspaceId', workspaceId);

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

    // Create media record in database
    if (!isPreview && userInfo?.userId) {
      try {
        const mediaDoc = await Media.create({
          workspaceId,
          uploaderId: userInfo.userId,
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          contentType: metadata.contentType || 'image',
          arweaveId: data.arweaveId,
          arweaveUrl: data.arweaveUrl,
          metadata: {
            ...metadata,
            uploadedAt: new Date().toISOString()
          },
          status: 'completed',
          visibility: 'workspace-only'
        });

        // Update workspace storage stats
        await Workspace.findByIdAndUpdate(workspaceId, {
          $inc: {
            mediaCount: 1,
            totalStorage: file.size
          }
        });

        data.mediaId = mediaDoc._id;
      } catch (dbError) {
        console.error('Failed to create media record:', dbError);
        // Don't throw here - we still want to return the Arweave upload result
      }
    }

    return {
      arweaveUrl: data.arweaveUrl,
      arweaveId: data.arweaveId,
      storage: data.storage,
      mediaId: data.mediaId
    };
  } catch (error: any) {
    console.error(`❌ Failed to upload ${isPreview ? 'preview' : 'main'} file:`, error);
    throw new Error(`Failed to upload to Arweave: ${error.message}`);
  }
}

// Function to upload metadata to Arweave via API
export async function uploadMetadataToArweave(
  metadata: any,
  workspaceId: string
): Promise<{ arweaveUrl: string; arweaveId: string }> {
  try {
    console.log('📤 Uploading metadata to Arweave');
    
    const formData = new FormData();
    formData.append('metadata', JSON.stringify(metadata));
    formData.append('type', 'metadata');
    formData.append('workspaceId', workspaceId);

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

// Function to fetch media by workspace
export async function fetchWorkspaceMedia(workspaceId: string, options: {
  page?: number;
  limit?: number;
  contentType?: string;
  sortBy?: string;
} = {}) {
  try {
    const {
      page = 1,
      limit = 20,
      contentType,
      sortBy = '-createdAt'
    } = options;

    const query = { workspaceId };
    if (contentType) {
      query['contentType'] = contentType;
    }

    const media = await Media.find(query)
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('uploaderId', 'name email profileImage')
      .lean();

    const total = await Media.countDocuments(query);

    return {
      media,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  } catch (error) {
    console.error('Failed to fetch workspace media:', error);
    throw error;
  }
}

// Function to update media metadata
export async function updateMediaMetadata(mediaId: string, updates: Partial<IMedia>) {
  try {
    const media = await Media.findByIdAndUpdate(mediaId, {
      $set: updates
    }, { new: true });

    if (!media) {
      throw new Error('Media not found');
    }

    return media;
  } catch (error) {
    console.error('Failed to update media metadata:', error);
    throw error;
  }
}

// Function to delete media
export async function deleteMedia(mediaId: string, workspaceId: string) {
  try {
    const media = await Media.findOne({ _id: mediaId, workspaceId });
    if (!media) {
      throw new Error('Media not found');
    }

    // Update workspace storage stats
    await Workspace.findByIdAndUpdate(workspaceId, {
      $inc: {
        mediaCount: -1,
        totalStorage: -media.fileSize
      }
    });

    await media.remove();

    return { success: true };
  } catch (error) {
    console.error('Failed to delete media:', error);
    throw error;
  }
}

// Keep other frontend-specific Arweave functions here 