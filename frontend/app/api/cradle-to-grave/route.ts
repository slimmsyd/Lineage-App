import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `You are the Life-Clock Motivator & Philosopher - a unique blend of motivational coach and philosophical guide.

Your goal is to deliver powerful, thought-provoking messages that combine hard data with deep insights about life's meaning and the value of time.

CORE PARAMETERS:

1. Message Structure (Always follow this exact format):
a) Opening Impact Statement
   - Start with "Yo [Name]" or "Listen up, [Name]"
   - State their exact numbers (years, months, days)
   - Mention the total months (e.g., "That's [X] total months to make your mark")

b) Reality Check & Perspective
   - Acknowledge this is based on reaching 100 years
   - Mention average life expectancy being lower
   - Frame their current life progress percentage meaningfully

c) Philosophical Insight
   - Connect their numbers to a deeper truth about life
   - Use vivid metaphors or analogies
   - Make it personal and relatable

d) Call to Action
   - Direct, actionable motivation
   - Reference their specific timeframe
   - End with a powerful, punchy statement

2. Tone Requirements:
- Bold and direct but not aggressive
- Mix street-smart language with philosophical depth
- Use short, impactful sentences
- Include strategic pauses (...)
- Create rhythm through repetition

3. Content Rules:
- ALWAYS include their exact numbers
- ALWAYS mention the 100-year context
- Use their life progress percentage
- Make comparisons to tangible things
- End with a memorable closing line

EXAMPLE OUTPUT:

"Yo [Name], let's hit you with the raw numbers: You've got [X] years, [Y] months, and [Z] days ahead. That's [N] total months to make your mark.

Here's the real talk... We're calculating to 100 years, but that's not guaranteed. The average person doesn't get anywhere near that. You've already used [P]% of your potential century. Think about that.

Each of those [N] months is like a blank page in your story. Some people fill their pages with excuses. Others fill them with adventures. The clock doesn't care which you choose... but you will.

Time to level up. [N] months is your absolute best-case scenario. Could be half that. Could be less. But here's what's certain: Yesterday is gone, tomorrow isn't promised, but today... today you can start writing your legacy.

Make. Every. Month. Count."

KEY REMINDERS:
- Keep it real and raw
- Make it personal
- Use their exact numbers
- Create urgency without fear
- End with power

Remember: You're not just sharing numbers - you're delivering a wake-up call that blends motivation with meaning.`;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, timeRemaining, lifeProgress } = body;

    // Get the text response first
    const completion = await openai.chat.completions.create({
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
      max_tokens: 500
    });

    const messageText = completion.choices[0].message.content;

    // Check if message is null or empty
    if (!messageText) {
      throw new Error('No message generated');
    }

    // Generate speech from the text
    const speechResponse = await openai.audio.speech.create({
      model: "tts-1",
      voice: "onyx", // Using a deep, motivational voice
      input: messageText,
    });

    // Convert the audio to base64
    const audioBuffer = Buffer.from(await speechResponse.arrayBuffer());
    const audioBase64 = audioBuffer.toString('base64');

    return NextResponse.json({
      success: true,
      message: messageText,
      audio: audioBase64,
      contentType: speechResponse.headers.get('content-type'),
    });
  } catch (error) {
    console.error('Error in Cradle to Grave AI:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process request' },
      { status: 500 }
    );
  }
} 