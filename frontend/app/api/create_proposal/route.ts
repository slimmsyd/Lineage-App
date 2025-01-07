import { NextResponse } from 'next/server';



const LOCALAPI = "http://127.0.0.1:5000"
const AZUREAPI = "https://agentinvoiceapi-gdanhxa5hfc3ebcm.canadacentral-01.azurewebsites.net"

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { client_name, project_scope, timeline, budget, deliverables } = body;

    console.log("Body", body)



    // Validate required fields
    if (!client_name || !project_scope || !timeline || !budget || !deliverables) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const response = await fetch(`${AZUREAPI}/create_proposal`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ client_name, project_scope, timeline, budget, deliverables }),
      });




      const data = await response.json();

      console.log("Data", data)



 

    // For now, we'll just return success
    return NextResponse.json(
      { 
        success: true, 
        message: 'Proposal created successfully',
        data: { data }
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error creating proposal:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create proposal' },
      { status: 500 }
    );
  }
}
