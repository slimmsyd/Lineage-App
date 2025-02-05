import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function createArDriveServer(driveName: string) {
  try {
    const walletPath = process.env.ARWEAVE_WALLET_FILE_PATH || './wallet.json';
    
    // Ensure wallet file exists
    if (!fs.existsSync(walletPath)) {
      throw new Error('Wallet file not found');
    }

    const { stdout } = await execAsync(`ardrive create-drive --wallet-file "${walletPath}" --drive-name "${driveName}"`);
    const response = JSON.parse(stdout);
    
    const driveEntry = response.created.find((entry: any) => entry.type === 'drive');
    
    if (!driveEntry) {
      throw new Error('Drive creation failed - No drive entry found in response');
    }

    return {
      entityId: driveEntry.entityId,
      entityName: driveEntry.entityName,
      metadataTxId: driveEntry.metadataTxId
    };
  } catch (error) {
    console.error('Error in createArDriveServer:', error);
    throw error;
  }
} 