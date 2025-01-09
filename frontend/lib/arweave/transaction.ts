import { arweave, masterWallet } from './masterWallet';

export interface TransactionMetadata {
    userId: string;
    familyId: string;
    contentType: string;
    accessControl: string[];
    originalOwner: string;
}

export interface TransactionResult {
    id: string;
    status: 'success' | 'error';
    message?: string;
}

export class TransactionManager {
    static async createTransaction(
        data: Buffer | ArrayBuffer,
        metadata: TransactionMetadata,
        onProgress?: (progress: number) => void
    ): Promise<TransactionResult> {
        try {
            console.log('Starting transaction creation...', {
                metadata,
                dataSize: data.byteLength
            });

            // Create transaction with proper configuration
            console.log('Creating Arweave transaction...');
            const transaction = await arweave.createTransaction({
                data: data,
                last_tx: '',  // Important for browser environment
                reward: '0',  // TestWeave will handle the reward
            });
            
            console.log('Transaction created:', {
                id: transaction.id,
                size: data.byteLength
            });

            // Add metadata tags
            console.log('Adding metadata tags...');
            transaction.addTag('App-Name', 'Lineage');
            transaction.addTag('Content-Type', metadata.contentType);
            transaction.addTag('User-Id', metadata.userId);
            transaction.addTag('Family-Id', metadata.familyId);
            transaction.addTag('Original-Owner', metadata.originalOwner);
            transaction.addTag('Access-Control', JSON.stringify(metadata.accessControl));
            transaction.addTag('Upload-Date', new Date().toISOString());
            console.log('Tags added:', transaction.tags);

            // Get test wallet and sign
            console.log('Getting TestWeave instance...');
            const testWeave = await masterWallet.getTestWeave();
            
            console.log('Generating test wallet...');
            const wallet = await testWeave.generateWallet();
            console.log('Wallet generated, signing transaction...');
            
            await arweave.transactions.sign(transaction, wallet);
            console.log('Transaction signed');

            // Post the transaction
            console.log('Uploading to TestWeave...');
            const uploader = await arweave.transactions.getUploader(transaction);
            
            while (!uploader.isComplete) {
                await uploader.uploadChunk();
                if (onProgress) {
                    onProgress(uploader.pctComplete);
                }
                console.log(`Upload progress: ${uploader.pctComplete}%`);
            }
            
            console.log('Upload complete');

            return {
                id: transaction.id,
                status: 'success'
            };

        } catch (error) {
            console.error('Transaction creation failed:', {
                error,
                errorMessage: error instanceof Error ? error.message : 'Unknown error',
                errorStack: error instanceof Error ? error.stack : undefined
            });
            return {
                id: '',
                status: 'error',
                message: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    }

    static async getTransaction(id: string): Promise<any> {
        try {
            console.log('Fetching transaction:', id);
            const testWeave = await masterWallet.getTestWeave();
            const transaction = await testWeave.getTransaction(id);
            console.log('Transaction fetched:', {
                id: transaction.id,
                hasData: !!transaction.data,
                tags: transaction.tags
            });
            return {
                id: transaction.id,
                data: transaction.data,
                tags: transaction.tags
            };
        } catch (error) {
            console.error('Failed to fetch transaction:', {
                id,
                error,
                errorMessage: error instanceof Error ? error.message : 'Unknown error'
            });
            throw new Error(`Failed to fetch transaction: ${error}`);
        }
    }

    static async getUserTransactions(userId: string): Promise<string[]> {
        console.log('Getting user transactions:', userId);
        return [];
    }

    static async getFamilyTransactions(familyId: string): Promise<string[]> {
        console.log('Getting family transactions:', familyId);
        return [];
    }
} 