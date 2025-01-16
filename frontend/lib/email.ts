import axios from 'axios';

async function getAccessToken() {
  try {
    const tokenEndpoint = `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}/oauth2/v2.0/token`;
    const response = await axios.post(tokenEndpoint, new URLSearchParams({
      client_id: process.env.AZURE_CLIENT_ID!,
      client_secret: process.env.AZURE_CLIENT_SECRET!,
      scope: 'https://graph.microsoft.com/.default',
      grant_type: 'client_credentials'
    }));

    return response.data.access_token;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      console.error('Token error details:', {
        status: error.response.status,
        data: error.response.data
      });
    }
    throw error;
  }
}

export async function sendEmail({
  to,
  subject,
  html
}: {
  to: string;
  subject: string;
  html: string;
}) {
  try {
    const accessToken = await getAccessToken();

    // Use application-level send mail endpoint without specific user
    const graphEndpoint = 'https://graph.microsoft.com/v1.0/users/info@kinnected.life/sendMail';
    
    const emailData = {
      message: {
        subject,
        body: {
          contentType: 'HTML',
          content: html
        },
        from: {
          emailAddress: {
            address: 'info@kinnected.life',
            name: 'Kinnected Family'
          }
        },
        toRecipients: [
          {
            emailAddress: {
              address: to
            }
          }
        ],
        internetMessageHeaders: [
          {
            name: 'X-MS-Exchange-Organization-AuthAs',
            value: 'Internal'
          },
          {
            name: 'X-MS-Exchange-Organization-AuthMechanism',
            value: '04'
          },
          {
            name: 'X-MS-Exchange-Organization-AuthSource',
            value: 'kinnected.life'
          },
          {
            name: 'X-Priority',
            value: '1'
          }
        ]
      },
      saveToSentItems: true
    };

    console.log('Sending email via Graph API:', {
      to,
      from: 'info@kinnected.life'
    });

    try {
      await axios.post(graphEndpoint, emailData, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'X-AnchorMailbox': 'info@kinnected.life',
          'Prefer': 'outlook.timezone="UTC"'
        }
      });
      console.log('Email sent successfully to:', to);
      return { success: true };
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 403) {
        console.error('Permission denied. Please verify:');
        console.error('1. The app has Mail.Send permissions');
        console.error('2. The permissions have admin consent');
        console.error('3. SPF and DKIM records are set up for kinnected.life');
      }
      throw error;
    }
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const errorData = error.response.data;
      console.error('Graph API error:', {
        status: error.response.status,
        message: errorData.error?.message || errorData.message,
        code: errorData.error?.code
      });
    }
    throw new Error('Failed to send email: ' + (error instanceof Error ? error.message : 'Unknown error'));
  }
} 