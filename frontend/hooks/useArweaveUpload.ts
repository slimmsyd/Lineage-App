import { useState } from 'react';

interface UploadProgress {
  progress: number;
  fileName: string;
}

interface ArweaveUploadProps {
  userId: string;
  familyId: string;
}

interface UploadResult {
  status: 'success' | 'error';
  transactionId?: string;
  message?: string;
}

export function useArweaveUpload({ userId, familyId }: ArweaveUploadProps) {
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadFile = async (file: File, metadata: any): Promise<UploadResult> => {
    try {
      // Validate required fields
      if (!userId) {
        throw new Error('User ID is required for upload');
      }

      if (!familyId) {
        throw new Error('Workspace ID is required for upload');
      }

      console.log('Starting file upload...', {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        userId,
        familyId,
        metadata
      });

      setIsUploading(true);
      setError(null);
      setUploadProgress({ fileName: file.name, progress: 0 });

      const formData = new FormData();
      formData.append('file', file);
      formData.append('userId', userId);
      formData.append('workspaceId', familyId);
      formData.append('contentType', metadata.contentType || 'image');
      formData.append('metadata', JSON.stringify({
        ...metadata,
        userId,
        workspaceId: familyId
      }));

      console.log('Uploading to API endpoint with formData:', {
        userId: formData.get('userId'),
        workspaceId: formData.get('workspaceId'),
        contentType: formData.get('contentType'),
        metadata: formData.get('metadata')
      });

      const response = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      console.log('Upload response:', data);

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to upload file');
      }

      setUploadProgress({ fileName: file.name, progress: 100 });

      return {
        status: 'success',
        transactionId: data.arweaveId || data.mediaId,
        message: 'File uploaded successfully'
      };

    } catch (err) {
      console.error('Upload failed:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload file';
      setError(errorMessage);
      return {
        status: 'error',
        message: errorMessage
      };
    } finally {
      setIsUploading(false);
    }
  };

  return {
    uploadFile,
    uploadProgress,
    isUploading,
    error,
    setError
  };
} 