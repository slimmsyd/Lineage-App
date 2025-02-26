import { QuotaManager } from './quotaManager';

export interface UploadOptions {
    file: File;
    userId: string;
    familyId: string;
    accessControl: string[];
    onProgress?: (progress: number) => void;
}

export interface UploadResponse {
    status: 'success' | 'error';
    id: string;
    message?: string;
    quotaRemaining?: number;
    arweaveId?: string;
    arweaveUrl?: string;
    pinataHash?: string;
    pinataUrl?: string;
    storage?: 'arweave' | 'pinata' | 'mongodb';
}

export class UploadService {
    static async upload(options: UploadOptions): Promise<UploadResponse> {
        try {
            console.log('Starting upload process...', {
                fileName: options.file.name,
                fileSize: options.file.size,
                fileType: options.file.type,
                userId: options.userId,
                familyId: options.familyId
            });

            // Check user quota
            const quotaCheck = await QuotaManager.checkQuota(options.userId, options.file.size);
            if (!quotaCheck.canUpload) {
                return {
                    id: '',
                    status: 'error',
                    message: quotaCheck.message,
                    quotaRemaining: quotaCheck.remainingStorage
                };
            }

            // Prepare form data
            const formData = new FormData();
            formData.append('file', options.file);
            formData.append('userId', options.userId);
            formData.append('workspaceId', options.familyId);
            formData.append('contentType', options.file.type);
            formData.append('metadata', JSON.stringify({
                accessControl: options.accessControl,
                originalOwner: options.userId
            }));

            // Upload to API endpoint
            console.log('Uploading to API endpoint...');
            const response = await fetch('/api/media/upload', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            console.log('Upload response:', data);

            if (!response.ok || !data.success) {
                throw new Error(data.error || 'Failed to upload file');
            }

            // Update quota
            await QuotaManager.updateQuota(options.userId, options.file.size);

            return {
                status: 'success',
                id: data.mediaId,
                arweaveId: data.arweaveId,
                arweaveUrl: data.arweaveUrl,
                pinataHash: data.pinataHash,
                pinataUrl: data.pinataUrl,
                storage: data.storage,
                quotaRemaining: quotaCheck.remainingStorage - options.file.size
            };

        } catch (error) {
            console.error('Upload failed:', error);
            return {
                id: '',
                status: 'error',
                message: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    }

    static async getUploadStatus(mediaId: string): Promise<string> {
        try {
            const response = await fetch(`/api/media/${mediaId}/status`);
            const data = await response.json();
            return data.status || 'error';
        } catch (error) {
            return 'error';
        }
    }

    static async getUserUploads(userId: string): Promise<string[]> {
        try {
            const response = await fetch(`/api/media/user/${userId}`);
            const data = await response.json();
            return data.success ? data.mediaIds : [];
        } catch (error) {
            return [];
        }
    }

    static async getFamilyUploads(familyId: string): Promise<string[]> {
        try {
            const response = await fetch(`/api/media/workspace/${familyId}`);
            const data = await response.json();
            return data.success ? data.mediaIds : [];
        } catch (error) {
            return [];
        }
    }
} 