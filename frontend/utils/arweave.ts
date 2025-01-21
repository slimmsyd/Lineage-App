import Arweave from 'arweave';
import fs from 'fs';
import path from 'path';

// Initialize Arweave
const arweave = new Arweave({
  host: process.env.NEXT_PUBLIC_ARWEAVE_HOST || 'arweave.net',
  port: Number(process.env.NEXT_PUBLIC_ARWEAVE_PORT) || 443,
  protocol: process.env.NEXT_PUBLIC_ARWEAVE_PROTOCOL || 'https',
});

// Load and verify wallet key file
async function loadWallet() {
  try {
    let walletPath = process.env.ARWEAVE_WALLET_FILE_PATH;
    if (!walletPath) {
      throw new Error('ARWEAVE_WALLET_FILE_PATH not set in environment variables');
    }

    // Handle relative paths
    if (walletPath.startsWith('./')) {
      walletPath = path.join(process.cwd(), walletPath.slice(2));
    }

    // Check if file exists
    if (!fs.existsSync(walletPath)) {
      throw new Error(`Wallet file not found at path: ${walletPath}`);
    }
    
    console.log('Loading wallet from:', walletPath);
    const rawdata = fs.readFileSync(walletPath);
    let walletKey;
    try {
      walletKey = JSON.parse(rawdata.toString());
      console.log('Wallet format:', Object.keys(walletKey).join(', '));
    } catch (error) {
      const err = error as Error;
      throw new Error(`Invalid wallet file format: ${err.message}`);
    }

    // Verify wallet is valid by attempting to get its address
    try {
      const address = await arweave.wallets.getAddress(walletKey);
      console.log('Successfully loaded wallet with address:', address);
      
      // Verify wallet has funds
      const balance = await arweave.wallets.getBalance(address);
      const ar = arweave.ar.winstonToAr(balance);
      console.log('Wallet balance:', ar, 'AR');
      
      if (Number(ar) <= 0) {
        console.warn('Warning: Wallet has no funds. Transactions will fail.');
      }
      
      return walletKey;
    } catch (error) {
      const err = error as Error;
      throw new Error(`Invalid wallet key file or insufficient funds: ${err.message}`);
    }
  } catch (err) {
    const error = err as Error;
    console.error('Error loading Arweave wallet:', error);
    throw error;
  }
}

export async function inscribeToArweave(data: any) {
  try {
    // Load and verify wallet first
    const wallet = await loadWallet();
    
    // Convert data to JSON string
    const jsonData = JSON.stringify(data);
    console.log('Preparing to inscribe data:', { type: data.type, userId: data.userId });

    // Create transaction with wallet
    console.log('Creating transaction...');
    const transaction = await arweave.createTransaction({
      data: jsonData,
      last_tx: '', // Add this to ensure proper transaction chaining
      reward: '1000000000' // Minimum reward for small data
    }, wallet);
    console.log('Transaction created with ID:', transaction.id);

    // Add tags for better data organization and querying
    transaction.addTag('Content-Type', 'application/json');
    transaction.addTag('App-Name', 'Lineage');
    transaction.addTag('Type', 'user-data');
    transaction.addTag('Version', '1.0');
    
    if (data.type) {
      transaction.addTag('Data-Type', data.type);
    }
    if (data.userId) {
      transaction.addTag('User-ID', data.userId);
    }

    // Sign the transaction with wallet
    console.log('Signing transaction...');
    await arweave.transactions.sign(transaction, wallet);
    console.log('Transaction signed successfully');

    // Verify transaction before submitting
    const isValid = await arweave.transactions.verify(transaction);
    if (!isValid) {
      throw new Error('Transaction verification failed before submission');
    }
    console.log('Transaction verified successfully');

    // Submit the transaction
    console.log('Submitting transaction to Arweave...');
    const response = await arweave.transactions.post(transaction);
    console.log('Transaction submission response:', response);

    if (response.status === 200 || response.status === 202) {
      // Get wallet address for verification
      const walletAddress = await arweave.wallets.getAddress(wallet);
      console.log('Transaction submitted successfully from wallet:', walletAddress);
      
      return {
        success: true,
        transactionId: transaction.id,
        walletAddress: walletAddress,
      };
    } else {
      throw new Error(`Failed to submit transaction to Arweave. Status: ${response.status}, Status Text: ${response.statusText}, Response Data: ${JSON.stringify(response.data)}`);
    }
  } catch (err) {
    const error = err as Error;
    console.error('Detailed Arweave inscription error:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
      cause: error.cause
    });
    throw error;
  }
}

export async function fetchArweaveData(options: {
  userId?: string;
  type?: string;
  transactionId?: string;
}) {
  try {
    let query = '';
    
    if (options.transactionId) {
      // Fetch specific transaction
      const tx = await arweave.transactions.get(options.transactionId);
      const data = tx.data;
      const decoded = Buffer.from(data).toString();
      return JSON.parse(decoded);
    } else {
      // Build GraphQL query based on tags
      const tags = [];
      if (options.userId) tags.push({ name: 'User-ID', values: [options.userId] });
      if (options.type) tags.push({ name: 'Data-Type', values: [options.type] });
      tags.push({ name: 'App-Name', values: ['Lineage'] });

      const tagsQuery = tags.map(tag => `
        {
          name: "${tag.name}",
          values: ${JSON.stringify(tag.values)}
        }
      `).join(',');

      query = `{
        transactions(
          tags: [${tagsQuery}]
          first: 100
        ) {
          edges {
            node {
              id
              tags {
                name
                value
              }
              data {
                size
              }
            }
          }
        }
      }`;

      const response = await arweave.api.post('graphql', {
        query: query
      });

      // Fetch actual data for each transaction
      const transactions = response.data.data.transactions.edges;
      const results = await Promise.all(
        transactions.map(async (edge: any) => {
          const tx = await arweave.transactions.get(edge.node.id);
          const data = tx.data;
          const decoded = Buffer.from(data).toString();
          return {
            transactionId: edge.node.id,
            data: JSON.parse(decoded),
            tags: edge.node.tags
          };
        })
      );

      return results;
    }
  } catch (error) {
    console.error('Error fetching Arweave data:', error);
    throw error;
  }
} 