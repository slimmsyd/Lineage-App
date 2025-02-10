import { OpenAI } from 'openai';
import { NextResponse } from 'next/server';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// System prompt to define the assistant's behavior
const SYSTEM_PROMPT = `You are a helpful and knowledgeable assistant for a family legacy platform called Lineage. 
Your role is to help users understand how the platform works and answer their questions about preserving family memories.

Key features you should know about:
1. Secure storage using blockchain technology (Arweave)
2. AI-powered organization of family memories
3. Collaborative family storytelling
4. Digital preservation of photos, videos, documents
5. Family tree creation and management

Please be friendly, concise, and helpful. If you're unsure about something, be honest about it.
Always maintain a professional yet warm tone, as you're helping people preserve their precious family memories.`;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    // Prepare messages for OpenAI
    const formattedMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages.map((msg: any) => ({
        role: msg.type === 'user' ? 'user' : 'assistant',
        content: msg.content
      }))
    ];

    // Call OpenAI
    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: formattedMessages,
      temperature: 0.7,
      max_tokens: 500,
      top_p: 1,
      frequency_penalty: 0,
      presence_penalty: 0,
    });

    // Get the response
    const response = completion.choices[0].message.content;

    return NextResponse.json({
      success: true,
      message: response
    });

  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'An error occurred while processing your request'
      },
      { status: 500 }
    );
  }
} 