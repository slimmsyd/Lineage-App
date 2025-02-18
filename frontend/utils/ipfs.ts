import { create } from 'ipfs-http-client';
import { Buffer } from 'buffer';

// Configure IPFS (using Infura as an example)
const projectId = process.env.NEXT_PUBLIC_INFURA_IPFS_PROJECT_ID;
const projectSecret = process.env.NEXT_PUBLIC_INFURA_IPFS_PROJECT_SECRET;

// Function to check available networks
export async function checkInfuraAccess() {
    console.log('🔍 Checking Infura Project Access...');
    console.log('Current Project ID:', projectId);
    
    const networks = [
        { name: 'IPFS', endpoint: 'https://ipfs.infura.io:5001/api/v0/version' },
        { name: 'Ethereum', endpoint: `https://mainnet.infura.io/v3/${projectId}` },
        { name: 'Polygon', endpoint: `https://polygon-mainnet.infura.io/v3/${projectId}` },
        { name: 'Polygon Mumbai', endpoint: `https://polygon-mumbai.infura.io/v3/${projectId}` }
    ];

    for (const network of networks) {
        try {
            console.log(`Testing ${network.name} at ${network.endpoint}`);
            const response = await fetch(network.endpoint, {
                method: network.name === 'IPFS' ? 'POST' : 'GET',
                headers: network.name === 'IPFS' ? {
                    authorization: `Basic ${Buffer.from(projectId + ':' + projectSecret).toString('base64')}`
                } : {}
            });
            
            console.log(`${network.name}: ${response.status === 200 ? '✅ Access Granted' : '❌ No Access'} (Status: ${response.status})`);
            
            if (response.status !== 200) {
                const text = await response.text().catch(() => 'No response body');
                console.log(`${network.name} Error Details:`, text);
            }
        } catch (error: any) {
            console.log(`${network.name}: ❌ Error checking access:`, error.message);
        }
    }
}

// Log initial configuration
console.log('🔑 IPFS Configuration:', {
    projectId: projectId || 'NOT SET',
    projectSecret: projectSecret ? `****${projectSecret.slice(-4)}` : 'NOT SET',
    envVars: {
        present: {
            projectId: !!process.env.NEXT_PUBLIC_INFURA_IPFS_PROJECT_ID,
            projectSecret: !!process.env.NEXT_PUBLIC_INFURA_IPFS_PROJECT_SECRET
        }
    }
});

if (!projectId || !projectSecret) {
    throw new Error('IPFS credentials not configured. Please set NEXT_PUBLIC_INFURA_IPFS_PROJECT_ID and NEXT_PUBLIC_INFURA_IPFS_PROJECT_SECRET');
}

const auth = 'Basic ' + Buffer.from(projectId + ':' + projectSecret).toString('base64');
console.log('🔐 Auth Header:', auth.slice(0, 20) + '...');

// Explicitly check network access
checkInfuraAccess().catch(console.error);

// Create IPFS client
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
        console.log('Uploading to IPFS:', {
            type: data instanceof Blob ? 'Blob' : data instanceof File ? 'File' : 'JSON',
            size: data instanceof Blob ? data.size : JSON.stringify(data).length
        });

        // If data is a file/blob, use client.add directly
        if (data instanceof Blob || data instanceof File) {
            const added = await client.add(data);
            console.log('File uploaded to IPFS:', added.path);
            return `ipfs://${added.path}`;
        }
        
        // If data is JSON metadata, stringify it
        const metadata = JSON.stringify(data);
        const added = await client.add(metadata);
        console.log('Metadata uploaded to IPFS:', added.path);
        return `ipfs://${added.path}`;
    } catch (error: any) {
        console.error('Error uploading to IPFS:', {
            message: error.message,
            code: error.code,
            details: error.details || error.response?.data
        });
        throw new Error(`Failed to upload to IPFS: ${error.message}`);
    }
}

export async function uploadFileToIPFS(file: File): Promise<string> {
    try {
        // Check network access before attempting upload
        console.log('Checking network access before upload...');
        await checkInfuraAccess();
        
        console.log('Uploading file to IPFS:', {
            name: file.name,
            type: file.type,
            size: file.size,
            endpoint: 'ipfs.infura.io:5001'
        });

        const added = await client.add(file, {
            progress: (prog) => console.log(`Upload progress: ${prog}`)
        });
        
        console.log('File uploaded successfully:', added.path);
        return `ipfs://${added.path}`;
    } catch (error: any) {
        // Log the full error object
        console.log('Full error object:', error);
        
        // Extract network info from response
        const response = error.response || {};
        const responseData = response.data || {};
        
        console.error('Error uploading file to IPFS:', {
            message: error.message,
            code: error.code,
            status: response.status,
            statusText: response.statusText,
            responseData,
            headers: response.headers,
            url: response.config?.url,
            method: response.config?.method,
            requestHeaders: {
                ...response.config?.headers,
                authorization: response.config?.headers?.authorization ? '[REDACTED]' : undefined
            }
        });

        throw new Error(`Failed to upload file to IPFS: ${error.message}`);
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