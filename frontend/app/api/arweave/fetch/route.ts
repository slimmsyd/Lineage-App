import { NextResponse } from 'next/server';
import { fetchArweaveData } from '../../../../utils/arweave';
import Arweave from 'arweave';

// Helper function to fetch transaction data (same as in test-query)
async function fetchTransactionData(arweave: Arweave, txId: string) {
  try {
    console.log(`[fetchTransactionData] Attempting to fetch data for ${txId}`);
    const data = await arweave.transactions.getData(txId, {
      decode: true,
      string: true
    });
    console.log(`[fetchTransactionData] Raw data received:`, data ? 'Data present' : 'No data');
    
    if (data) {
      const parsed = JSON.parse(data as string);
      console.log(`[fetchTransactionData] Successfully parsed data for ${txId}:`, parsed);
      return parsed;
    }
    return null;
  } catch (error) {
    console.error(`[fetchTransactionData] Error fetching data for ${txId}:`, error);
    return null;
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const type = searchParams.get('type');
    const transactionId = searchParams.get('transactionId');

    console.log('\n=== Arweave Fetch Request ===');
    console.log('[Fetch] Input Parameters:', { userId, type, transactionId });

    // Initialize Arweave
    const arweave = Arweave.init({
      host: 'arweave.net',
      port: 443,
      protocol: 'https'
    });

    // Direct Transaction Fetch Path
    if (transactionId) {
      console.log(`[Fetch] Attempting direct transaction fetch for: ${transactionId}`);
      try {
        // Step 1: Get transaction
        console.log('[Fetch] Step 1: Getting transaction object');
        const tx = await arweave.transactions.get(transactionId);
        console.log('[Fetch] Transaction object retrieved');
        
        // Step 2: Extract tags
        console.log('[Fetch] Step 2: Extracting tags');
        const tags = [];
        tx.get('tags').forEach((tag: any) => {
          try {
            const tagName = tag.get('name', { decode: true, string: true });
            const tagValue = tag.get('value', { decode: true, string: true });
            tags.push({ name: tagName, value: tagValue });
            console.log(`[Fetch] Found tag: ${tagName} = ${tagValue}`);
          } catch (tagError) {
            console.error('[Fetch] Error processing tag:', tagError);
          }
        });

        // Step 3: Get transaction data
        console.log('[Fetch] Step 3: Fetching transaction data');
        const txData = await fetchTransactionData(arweave, transactionId);
        console.log('[Fetch] Transaction data fetched:', txData ? 'Data present' : 'No data');

        // Step 4: Format response
        const formattedTags = tags.reduce((acc: any, tag: any) => {
          acc[tag.name] = tag.value;
          return acc;
        }, {});

        console.log('[Fetch] Final transaction data:', {
          id: transactionId,
          tagsFound: tags.length,
          tags: formattedTags,
          hasContent: !!txData
        });
        
        return NextResponse.json({
          success: true,
          data: [{
            id: transactionId,
            tags: formattedTags,
            content: txData,
            viewBlock: `https://viewblock.io/arweave/tx/${transactionId}`
          }]
        });
      } catch (txError) {
        console.error('[Fetch] Direct transaction fetch failed:', txError);
      }
    }

    // GraphQL Query Path
    console.log('[Fetch] Constructing GraphQL query');
    const query = `
      query {
        transactions(
          tags: [
            # Primary tags (new format)
            { name: "app", values: ["Kinnected"] },
            { name: "type", values: ["milestone"] },
            { name: "userId", values: ["678ee603635820eaa15fe202"] },
            
            # Fallback tags (old format)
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
              block {
                height
                timestamp
              }
            }
          }
        }
      }
    `;

    console.log('[Fetch] Executing GraphQL query:', query);

    const graphqlData = await fetchArweaveData(query);
    console.log('[Fetch] GraphQL raw response:', JSON.stringify(graphqlData, null, 2));

    if (!graphqlData?.data?.transactions?.edges) {
      console.log('[Fetch] No transactions found in GraphQL response');
      return NextResponse.json({
        success: true,
        data: [],
        message: 'No transactions found'
      });
    }

    console.log(`[Fetch] Found ${graphqlData.data.transactions.edges.length} transactions in GraphQL response`);

    // Process each transaction
    const transactions = await Promise.all(
      graphqlData.data.transactions.edges.map(async (edge: any) => {
        try {
          const txId = edge.node.id;
          console.log(`[Fetch] Processing transaction: ${txId}`);
          
          const transactionData = await fetchTransactionData(arweave, txId);
          
          const formattedTags = edge.node.tags.reduce((acc: any, tag: any) => {
            acc[tag.name] = tag.value;
            return acc;
          }, {});

          console.log(`[Fetch] Transaction ${txId} processed:`, {
            hasData: !!transactionData,
            tags: formattedTags
          });

          return {
            id: txId,
            tags: formattedTags,
            content: transactionData,
            blockInfo: edge.node.block || null,
            dataSize: edge.node.data?.size || 0,
            viewBlock: `https://viewblock.io/arweave/tx/${txId}`
          };
        } catch (error) {
          console.error(`[Fetch] Error processing transaction ${edge.node.id}:`, error);
          return null;
        }
      })
    );

    const validTransactions = transactions.filter(Boolean);
    console.log(`[Fetch] Final result: ${validTransactions.length} valid transactions found`);

    return NextResponse.json({
      success: true,
      data: validTransactions
    });

  } catch (error) {
    console.error('[Fetch] Route error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch Arweave data'
    }, { status: 500 });
  }
} 