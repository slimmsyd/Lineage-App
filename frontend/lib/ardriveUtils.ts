import { execSync } from 'child_process';
import path from 'path';
import fs from 'fs';

// Update to use root folder ID instead of drive ID
const FAMILY_LEGACY_ROOT_FOLDER_ID = '6f505f65-7c99-4af3-9889-f7dbd7240046';

// Use absolute path for wallet
const WALLET_PATH = path.join(process.cwd(), 'wallet.json');

export async function testArDriveUpload(filePath: string): Promise<boolean> {
  try {
    const command = `ardrive upload-file --local-path "${filePath}" --parent-folder-id "${FAMILY_LEGACY_ROOT_FOLDER_ID}" -w "${WALLET_PATH}"`;
    
    console.log('Executing command:', command);
    console.log('Checking if files exist:');
    console.log('- Wallet exists:', fs.existsSync(WALLET_PATH));
    console.log('- File exists:', fs.existsSync(filePath));
    
    // Execute command synchronously to get direct output
    const output = execSync(command, { 
      encoding: 'utf8',
      stdio: 'pipe',
      shell: true 
    });
    
    console.log('Command output:', output);
    return true;
  } catch (error) {
    console.error('Upload error:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      // Try to execute ardrive version to check if CLI is installed
      try {
        const ardriveVersion = execSync('ardrive --version', { encoding: 'utf8' });
        console.log('ArDrive CLI version:', ardriveVersion);
      } catch (versionError) {
        console.error('ArDrive CLI might not be installed or not in PATH');
      }
    }
    throw error;
  }
}

// Test function with more logging
export async function runUploadTest() {
  try {
    const testFilePath = path.join(process.cwd(), 'public', 'assets', 'chatSend.svg');
    
    // Verification logs
    console.log('Environment details:');
    console.log('- Current working directory:', process.cwd());
    console.log('- Wallet path:', WALLET_PATH);
    console.log('- Test file path:', testFilePath);
    console.log('- NODE_ENV:', process.env.NODE_ENV);
    
    // Check if files exist
    if (!fs.existsSync(testFilePath)) {
      throw new Error(`Test file not found at: ${testFilePath}`);
    }
    if (!fs.existsSync(WALLET_PATH)) {
      throw new Error(`Wallet file not found at: ${WALLET_PATH}`);
    }
    
    // Check file permissions
    try {
      fs.accessSync(WALLET_PATH, fs.constants.R_OK);
      fs.accessSync(testFilePath, fs.constants.R_OK);
    } catch (error) {
      throw new Error('Permission denied accessing files');
    }
    
    // Try to read wallet file to verify it's valid
    try {
      const walletContent = fs.readFileSync(WALLET_PATH, 'utf8');
      console.log('Wallet file is readable and contains data');
    } catch (error) {
      throw new Error('Failed to read wallet file');
    }
    
    console.log('Starting upload test...');
    const result = await testArDriveUpload(testFilePath);
    console.log('Upload test result:', result);
    return result;
  } catch (error) {
    console.error('Test upload failed:', error);
    throw error;
  }
} 