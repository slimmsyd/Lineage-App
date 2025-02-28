import { NextResponse } from 'next/server';
import OpenAI from 'openai';

// Set runtime configuration for Edge
export const runtime = 'edge';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Shortened system prompt for faster processing
const SYSTEM_PROMPT = `You are a Life-Clock Motivator. Create a short, powerful message using these rules:

1. Format:
- Start with "Yo [Name]" or "Listen up, [Name]"
- State their numbers (years, months, days)
- Include total months
- Add one key insight
- End with a powerful call to action

2. Keep it:
- Under 3 paragraphs
- Direct and impactful
- Personal to their numbers

Always include their exact numbers and life progress percentage.`;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, timeRemaining, lifeProgress } = body;

    const completion = await Promise.race([
      openai.chat.completions.create({
        model: "gpt-4-turbo-preview",
        messages: [
          {
            role: "system",
            content: SYSTEM_PROMPT
          },
          {
            role: "user",
            content: JSON.stringify({
              name,
              timeRemaining,
              lifeProgress
            })
          }
        ],
        temperature: 0.7,
        max_tokens: 300, // Reduced token count
        presence_penalty: 0.1,
        frequency_penalty: 0.1,
      }),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('OpenAI timeout')), 4000) // Reduced timeout
      )
    ]) as OpenAI.Chat.ChatCompletion;

    const messageText = completion.choices[0].message.content;

    if (!messageText) {
      throw new Error('No message generated');
    }

    return NextResponse.json({
      success: true,
      message: messageText,
    });

  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Request failed - please try again' },
      { status: 500 }
    );
  }
} 