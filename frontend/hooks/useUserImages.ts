import { useState, useEffect } from 'react';

console.log("useUserImages hook file loaded");

interface MediaAsset {
  id: string;
  url: string;
  filename: string;
  uploadDate: string;
  contentType: string;
  metadata?: {
    type?: string;
    description?: string;
    location?: string;
    people?: string[];
    date?: string;
    story?: string;
    mongoFileId?: string;
    pinataHash?: string;
    pinataUrl?: string;
    storage?: string;
    renderUrl?: string;
  };

}


interface ImageMetadata {
  userId: string;
  type: string;
  originalName: string;
  contentType: string;
  size: number;
  uploadDate: string;
}

interface GridFSImage {
  id: string;
  filename: string;
  contentType: string;
  size: number;
  uploadDate: string;
  metadata: ImageMetadata;
  url: string;
}

interface UseUserImagesReturn {
  images: GridFSImage[];
  isLoading: boolean;
  error: string | null;
  refreshImages: () => Promise<void>;
  deleteImage: (imageId: string) => Promise<boolean>;
  canUploadMore: boolean;
}
interface UseWorkspaceAssetsReturn {
  assets: MediaAsset[];
  isLoading: boolean;
  error: string | null;
  deleteAsset: (assetId: string) => Promise<boolean>;
}

export function useWorkspaceAssets(workspaceId?: string): UseWorkspaceAssetsReturn {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  console.log("[useUserImages] Hook initialized with workspaceId:", workspaceId);

  useEffect(() => {
    console.log("[useUserImages] useEffect triggered with workspaceId:", workspaceId);
    
    // Reset states when workspaceId changes
    setAssets([]);
    setError(null);

    async function fetchWorkspaceAssets() {
      // Only fetch if we have a non-empty workspaceId
      if (!workspaceId?.trim()) {
        console.log("[useUserImages] No workspaceId provided, skipping fetch");
        return;
      }

      try {
        console.log("[useUserImages] Starting fetch for workspaceId:", workspaceId);
        setIsLoading(true);
        
        const response = await fetch(`/api/workspaces/${workspaceId}/assets`);
        console.log("[useUserImages] Received response:", response.status);
        
        const data = await response.json();
        console.log("[useUserImages] Parsed data:", data);

        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch workspace assets');
        }

        setAssets(data.assets || []);
        console.log("[useUserImages] Successfully set assets:", data.assets?.length || 0);
      } catch (err) {
        console.error("[useUserImages] Error in fetchWorkspaceAssets:", err);
        setError(err instanceof Error ? err.message : 'Failed to fetch assets');
      } finally {
        setIsLoading(false);
      }
    }

    fetchWorkspaceAssets();
  }, [workspaceId]);

  const deleteAsset = async (assetId: string) => {
    if (!workspaceId?.trim()) {
      console.error("[useUserImages] Cannot delete asset: no workspace ID");
      return false;
    }

    try {
      const response = await fetch(`/api/workspaces/${workspaceId}/assets/${assetId}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      
      if (response.ok) {
        setAssets(current => current.filter(asset => asset.id !== assetId));
        return true;
      }
      return false;
    } catch (err) {
      console.error('[useUserImages] Error deleting asset:', err);
      return false;
    }
  };

  return {
    assets,
    isLoading,
    error,
    deleteAsset
  };
}

function useUserImages(userId: string): UseUserImagesReturn {
  const [images, setImages] = useState<GridFSImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const MAX_IMAGES = 6;
  const canUploadMore = images.length < MAX_IMAGES;

  const deleteImage = async (imageId: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/images/${imageId}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      
      if (data.success) {
        await fetchImages(); // Refresh the images list
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error deleting image:', err);
      return false;
    }
  };

  const fetchImages = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(`/api/images/user/${userId}`);
      const data = await response.json();
      console.log("Logging the the data from", data)
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch images');
      }

      setImages(data.images);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch images');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchImages();
    }
  }, [userId]);

  return {
    images,
    isLoading,
    error,
    refreshImages: fetchImages,
    deleteImage,
    canUploadMore
  };
}

export { useUserImages }; 