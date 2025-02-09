import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Workspace from '@/app/api/models/Workspace';
import { ethers } from 'ethers';

// You'll need to add these to your .env
const ETHEREUM_RPC_URL = process.env.ETHEREUM_RPC_URL;
const POLYGON_RPC_URL = process.env.POLYGON_RPC_URL;
// Add API keys for price feeds
const COINGECKO_API_KEY = process.env.COINGECKO_API_KEY;

async function getWalletValue(address: string, chain: string) {
  try {
    // Connect to appropriate network
    const provider = new ethers.JsonRpcProvider(
      chain === 'ethereum' ? ETHEREUM_RPC_URL : POLYGON_RPC_URL
    );
    
    // Get native token balance
    const balance = await provider.getBalance(address);
    
    // Get token balances (you might want to use Moralis, Covalent, or similar API)
    // This is a simplified example
    const nativeTokenPrice = await fetchTokenPrice(chain);
    const nativeTokenValue = parseFloat(ethers.formatEther(balance)) * nativeTokenPrice;
    
    return nativeTokenValue;
  } catch (error) {
    console.error(`Error fetching wallet value for ${address}:`, error);
    return 0;
  }
}

async function fetchTokenPrice(chain: string) {
  // Implement price fetching logic using CoinGecko or similar
  const response = await fetch(
    `https://api.coingecko.com/api/v3/simple/price?ids=${chain}&vs_currencies=usd`,
    {
      headers: {
        'x-cg-api-key': COINGECKO_API_KEY || ''
      }
    }
  );
  const data = await response.json();
  return data[chain].usd;
}

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();
    
    // Get workspace members with their wallet info
    const workspace = await Workspace.findById(params.id)
      .populate({
        path: 'members.userId',
        select: 'wallets'
      });
    
    if (!workspace) {
      return NextResponse.json({ 
        success: false, 
        error: 'Workspace not found' 
      }, { status: 404 });
    }

    // Calculate total value across all wallets
    let totalValue = 0;
    for (const member of workspace.members) {
      // @ts-ignore - handle populated User document
      const wallets = member.userId?.wallets || [];
      for (const wallet of wallets) {
        const walletValue = await getWalletValue(wallet.address, wallet.chain);
        totalValue += walletValue;
      }
    }

    return NextResponse.json({
      success: true,
      totalValue,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Error calculating network value:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to calculate network value' 
    }, { status: 500 });
  }
} 