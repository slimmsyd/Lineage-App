import { NextResponse } from 'next/server';
import Arweave from 'arweave';

/**
 * Test endpoint to understand Arweave transaction querying and retrieval
 * This endpoint performs multiple tests:
 * 1. Basic transaction query without filters
 * 2. Query with Kinnected-specific tags
 * 3. Query with ArDrive tags
 * 4. Direct transaction fetch
 */

// Move function declaration outside
async function fetchTransactionData(arweave: Arweave, txId: string) {
  try {
    // First try to get transaction data directly
    try {
      const data = await arweave.transactions.getData(txId, {
        decode: true,
        string: true
      });
      
      if (data) {
        const parsed = JSON.parse(data as string);
        return parsed;
      }
    } catch (directError) {
      console.log(`Direct fetch failed for ${txId}, trying gateway...`);
    }

    // If direct fetch fails, try gateway
    try {
      const gatewayResponse = await fetch(`https://arweave.net/${txId}`);
      if (gatewayResponse.ok) {
        const data = await gatewayResponse.text();
        try {
          return JSON.parse(data);
        } catch {
          return data;
        }
      }
    } catch (gatewayError) {
      console.log(`Gateway fetch failed for ${txId}`);
    }

    return null;
  } catch (error) {
    console.error(`Error fetching data for transaction ${txId}:`, error);
    return null;
  }
}

export async function GET(request: Request) {
  try {
    // Initialize Arweave with mainnet configuration
    const arweave = Arweave.init({
      host: 'arweave.net',
      port: 443,
      protocol: 'https',
      timeout: 20000, // Increase timeout to 20 seconds
    });

    /**
     * Updated query to include data field
     */
    const queries = [
      // Test 1: Basic query - no filters
      `query {
        transactions(
          first: 10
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
                type
              }
            }
          }
        }
      }`,
      
      // Test 2: Query Kinnected app transactions
      // This matches our app-specific tag structure
      `query {
        transactions(
          first: 10
          tags: [
            { name: "app", values: ["Kinnected"] }
          ]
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
                type
              }
              block {
                height
                timestamp
              }
            }
          }
        }
      }`,

      // Test 3: Query ArDrive transactions
      // Since we use ArDrive-CLI to upload, this helps verify ArDrive integration
      `query {
        transactions(
          first: 10
          tags: [
            { name: "App-Name", values: ["ArDrive-CLI"] }
          ]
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
                type
              }
              block {
                height
                timestamp
              }
            }
          }
        }
      }`,

      // Add this query to test both tag formats
      `query {
        transactions(
          tags: [
            { name: "app", values: ["Kinnected"] },
            { name: "type", values: ["milestone"] }
          ]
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
                type
              }
            }
          }
        }
      }`,

      // New format with both styles of tags
      `query {
        transactions(
          tags: [
            { name: "App-Name", values: ["Kinnected"] },
            { name: "Type", values: ["milestone"] },
            { name: "User-Id", values: ["678ee603635820eaa15fe202"] }
          ]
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
                type
              }
            }
          }
        }
      }`,

      // Combined format query (most comprehensive)
      `query {
        transactions(
          tags: [
            { name: "app", values: ["Kinnected"] },
            { name: "App-Name", values: ["Kinnected"] },
            { name: "type", values: ["milestone"] },
            { name: "Type", values: ["milestone"] },
            { name: "userId", values: ["678ee603635820eaa15fe202"] },
            { name: "User-Id", values: ["678ee603635820eaa15fe202"] }
          ]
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
                type
              }
            }
          }
        }
      }`
    ];

    /**
     * Execute all test queries in parallel
     * Each query is wrapped in error handling to prevent one failure from stopping all tests
     */
    const results = await Promise.all(
      queries.map(async (query, index) => {
        try {
          // Make GraphQL request to Arweave
          const response = await fetch('https://arweave.net/graphql', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ query }),
          });
          
          const rawData = await response.json();
          
          // Process and fetch full data for each transaction
          const processedData = await Promise.all(
            (rawData.data?.transactions?.edges || []).map(async (edge: any) => {
              const txId = edge.node.id;
              const transactionData = await fetchTransactionData(arweave, txId);
              
              return {
                id: txId,
                tags: edge.node.tags.reduce((acc: any, tag: any) => {
                  acc[tag.name] = tag.value;
                  return acc;
                }, {}),
                blockInfo: edge.node.block || null,
                dataSize: edge.node.data?.size || 0,
                content: transactionData, // The actual milestone data
                viewBlock: `https://viewblock.io/arweave/tx/${txId}`
              };
            })
          );

          console.log(`Query ${index + 1} Results:`, {
            transactionsFound: processedData.length,
            transactions: processedData.map(tx => ({
              id: tx.id,
              tags: tx.tags,
              hasContent: !!tx.content,
              content: tx.content // This will show the actual milestone data
            }))
          });

          return {
            queryIndex: index + 1,
            success: true,
            data: processedData,
            rawResponse: rawData
          };
        } catch (error) {
          return {
            queryIndex: index + 1,
            success: false,
            error: error instanceof Error ? error.message : 'Query failed'
          };
        }
      })
    );

    /**
     * Direct Transaction Test
     * Attempt to fetch a specific transaction directly using Arweave SDK
     * This tests an alternative to GraphQL querying
     */
    const txId = 'Z-oTlOM9CBdQrW3Pt_pOlRFi0JqNZCfjaQpQtuAZGuI';
    let directTxResult = null;
    
    try {
      // Fetch transaction object
      const tx = await arweave.transactions.get(txId);
      
      // Extract tags safely with type checking
      const tags: any[] = [];
      const txTags = tx.get('tags');
      if (Array.isArray(txTags)) {
        txTags.forEach((tag: any) => {
          try {
            tags.push({
              name: tag.get('name', { decode: true, string: true }),
              value: tag.get('value', { decode: true, string: true })
            });
          } catch (tagError) {
            console.error('Error processing tag:', tagError);
          }
        });
      } else {
        console.error('Transaction tags are not an array');
      }

      // Fetch and decode the actual transaction data
      const txData = await arweave.transactions.getData(txId, {
        decode: true,
        string: true
      });

      const parsedData = txData ? JSON.parse(txData as string) : null;

      // Structure the direct transaction result
      directTxResult = {
        success: true,
        transaction: {
          id: txId,
          tags: tags.reduce((acc: any, tag: any) => {
            acc[tag.name] = tag.value;
            return acc;
          }, {}),
          data: parsedData, // The actual milestone content
          metadata: {
            size: tx.data ? tx.data.length : 0,
            timestamp: tx.get('timestamp'),
          }
        }
      };

      // Log detailed transaction information for debugging
      console.log('Direct Transaction Details:', {
        id: txId,
        tagsFound: tags.length,
        tags: directTxResult.transaction.tags,
        dataSize: directTxResult.transaction.metadata.size,
        hasData: !!txData,
        content: parsedData // Log the actual milestone content
      });

    } catch (error) {
      console.error('Direct Transaction Error:', error);
      directTxResult = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch transaction'
      };
    }

    // Return structured results
    return NextResponse.json({
      success: true,
      queryResults: results.map(result => ({
        queryIndex: result.queryIndex,
        success: result.success,
        transactionsFound: result.success ? result.data?.length || 0 : 0,
        data: result.data, // Now includes full transaction content
        error: result.error
      })),
      directTransactionResult: directTxResult // Now includes full transaction content
    });

  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Test failed'
    }, { status: 500 });
  }
} 