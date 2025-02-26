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
  };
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