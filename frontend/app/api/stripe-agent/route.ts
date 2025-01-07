import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { message, stripeKey } = await request.json();
    
    const LOCALAPI = "http://127.0.0.1:5000"
    const AZUREAPI = "https://agentinvoiceapi-gdanhxa5hfc3ebcm.canadacentral-01.azurewebsites.net/"

    console.log("Logging Stripe Key", stripeKey)
    console.log("Logging Message", message)
    
    const response = await fetch(`${AZUREAPI}/generate_payment_link`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message, stripeKey }),
    });

    // Log the response status and headers for debugging
    console.log('Response headers:', Object.fromEntries(response.headers));

    // Try to parse response as JSON, with error handling
    let data;
    try {
      const textResponse = await response.text();
      console.log('Raw response:', textResponse);
      data = JSON.parse(textResponse);
    } catch (parseError) {
      console.error('Failed to parse response:', parseError);
      throw new Error('Invalid response format from server', { cause: parseError });
    }

    if (!response.ok) {
      const errorMessage = data.details || data.error || 'Failed to generate payment link';
      throw new Error(errorMessage);
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Payment link generation error:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      cause: error instanceof Error ? error.cause : undefined,
      // url: '/api/python/generate-payment-link',
      // environment: {
      //   VERCEL_URL: process.env.VERCEL_URL,
      //   NODE_ENV: process.env.NODE_ENV
      // }
    });
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to generate payment link' ,
           details: error instanceof Error ? error.message : 'Unknown error',

      },
      { status: 500 }
    );
  }
} 