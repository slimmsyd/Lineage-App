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
    const startTime = Date.now();

    // Log the input data
    console.log('Input data:', { name, timeRemaining, lifeProgress });

    try {
      const completion = await Promise.race([
        openai.chat.completions.create({
          model: "gpt-3.5-turbo",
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
          max_tokens: 300,
          presence_penalty: 0.1,
          frequency_penalty: 0.1,
        }),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('OpenAI request timeout after 10s')), 10000)
        )
      ]) as OpenAI.Chat.ChatCompletion;

      const messageText = completion.choices[0]?.message?.content;

      if (!messageText) {
        console.error('No message in completion:', completion);
        throw new Error('No message generated');
      }

      // Check if we have enough time left for speech generation
      const timeElapsed = Date.now() - startTime;
      const timeLeftForSpeech = 10000 - timeElapsed;

      // Only attempt speech if we have at least 5 seconds left
      if (timeLeftForSpeech >= 5000) {
        try {
          // Take only first paragraph for speech
          const speechText = messageText.split('\n')[0];

          const speechResponse = await Promise.race([
            openai.audio.speech.create({
              model: "tts-1",
              voice: "onyx",
              input: speechText,
              speed: 1.2,
              response_format: "mp3",
            }),
            new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Speech generation timeout')), timeLeftForSpeech)
            )
          ]);

          const audioBuffer = Buffer.from(await speechResponse.arrayBuffer());
          
          // Log successful response with audio
          console.log('AI Response generated successfully with audio');

          return NextResponse.json({
            success: true,
            message: messageText,
            audio: audioBuffer.toString('base64'),
            contentType: speechResponse.headers.get('content-type'),
          });
        } catch (speechError) {
          // If speech fails, fall back to text-only
          console.log('Speech generation skipped or failed, falling back to text-only');
          return NextResponse.json({
            success: true,
            message: messageText,
          });
        }
      } else {
        // Not enough time left for speech
        console.log('Skipping speech generation due to time constraints');
        return NextResponse.json({
          success: true,
          message: messageText,
        });
      }

    } catch (aiError: any) {
      console.error('OpenAI API Error:', {
        error: aiError,
        message: aiError.message,
        code: aiError.code,
        type: aiError.type
      });
      
      return NextResponse.json({
        success: false,
        error: 'AI generation failed - please try again',
        details: aiError.message
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Request processing error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to process request',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 