import { NextResponse } from 'next/server';
import { inscribeToArweave } from '../../../../utils/arweave';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    // First verify wallet file exists
    let walletPath = process.env.ARWEAVE_WALLET_FILE_PATH;
    if (!walletPath) {
      return NextResponse.json({
        success: false,
        error: 'ARWEAVE_WALLET_FILE_PATH not set'
      }, { status: 500 });
    }

    // Handle relative paths
    if (walletPath.startsWith('./')) {
      walletPath = path.join(process.cwd(), walletPath.slice(2));
    }

    if (!fs.existsSync(walletPath)) {
      return NextResponse.json({
        success: false,
        error: `Wallet file not found at ${walletPath}`,
        currentDirectory: process.cwd(),
        searchedPath: walletPath
      }, { status: 500 });
    }

    // Read wallet file for verification
    const walletContent = JSON.parse(fs.readFileSync(walletPath, 'utf8'));
    const walletKeys = Object.keys(walletContent);

    // Create a smaller test message
    const testData = {
      type: 'test',
      message: 'Test',
      timestamp: new Date().toISOString()
    };

    // Try to inscribe it
    const result = await inscribeToArweave(testData);

    return NextResponse.json({
      success: true,
      message: 'Test inscription successful',
      transaction: {
        id: result.transactionId,
        walletAddress: result.walletAddress
      },
      wallet: {
        path: walletPath,
        format: walletKeys,
        exists: true
      }
    });
  } catch (error) {
    console.error('Test inscription failed:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      walletPath: process.env.ARWEAVE_WALLET_FILE_PATH,
      currentDirectory: process.cwd(),
      details: error instanceof Error ? {
        message: error.message,
        stack: error.stack,
        name: error.name
      } : undefined
    }, { status: 500 });
  }
} 