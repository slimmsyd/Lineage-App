import { create } from 'ipfs-http-client';
import { Buffer } from 'buffer';

// Configure IPFS (using Infura as an example)
const projectId = process.env.NEXT_PUBLIC_INFURA_IPFS_PROJECT_ID;
const projectSecret = process.env.NEXT_PUBLIC_INFURA_IPFS_PROJECT_SECRET;
const auth = 'Basic ' + Buffer.from(projectId + ':' + projectSecret).toString('base64');

const client = create({
    host: 'ipfs.infura.io',
    port: 5001,
    protocol: 'https',
    headers: {
        authorization: auth,
    },
});

export async function uploadToIPFS(data: any): Promise<string> {
    try {
        // If data is a file/blob, use client.add directly
        if (data instanceof Blob || data instanceof File) {
            const added = await client.add(data);
            return `ipfs://${added.path}`;
        }
        
        // If data is JSON metadata, stringify it
        const metadata = JSON.stringify(data);
        const added = await client.add(metadata);
        return `ipfs://${added.path}`;
    } catch (error) {
        console.error('Error uploading to IPFS:', error);
        throw new Error('Failed to upload to IPFS');
    }
}

export async function uploadFileToIPFS(file: File): Promise<string> {
    try {
        const added = await client.add(file);
        return `ipfs://${added.path}`;
    } catch (error) {
        console.error('Error uploading file to IPFS:', error);
        throw new Error('Failed to upload file to IPFS');
    }
}

// Helper function to convert IPFS URL to HTTP URL for display
export function ipfsToHttp(ipfsUrl: string): string {
    if (!ipfsUrl) return '';
    // Remove ipfs:// prefix
    const hash = ipfsUrl.replace('ipfs://', '');
    // Return HTTP gateway URL
    return `https://ipfs.io/ipfs/${hash}`;
} 