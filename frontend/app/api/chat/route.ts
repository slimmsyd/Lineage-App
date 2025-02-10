import { OpenAI } from 'openai';
import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import mongoose from 'mongoose';
import ChatMessage from '@/models/ChatMessage';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Connect to MongoDB
const connectDB = async () => {
  if (mongoose.connections[0].readyState) return;
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
  }
};

// System prompt to define the assistant's behavior
const SYSTEM_PROMPT = `You are a friendly helper for Kinnected, a family memory app. Your job is to explain how our app works in simple terms that even a 5th grader can understand.

WHAT WE DO:
1. **Keep Family Memories Safe**
- Store photos, videos, and stories securely
- Only family members can see the content
- Everything is protected with strong security

2. **Share Family Stories Together**
- Everyone in the family can add their memories
- Share photos and write stories
- Comment and talk about memories together

3. **Smart Organization**
- The app helps sort your photos and stories
- Finds faces in photos to organize them
- Creates timelines of your family history

4. **Interactive Family Tree**
- See your family tree come to life as an interactive graph
- Connect with relatives through visual family connections
- Explore your family history in a dynamic way
- Transform family connections into dynamic, interactive node graphs
- Visualize relationships and connections clearly

5. **Build Your Legacy Now**
- Start preserving your family history today
- Create lasting memories for future generations
- Add stories, photos, and documents as you go
- Begin building your family's digital legacy immediately
- Preserve stories and memories for future generations

6. **Community-Driven Platform**
- Work together as a family to build your legacy
- Everyone contributes to the family story
- Share and celebrate your family's journey
- Foster ongoing interaction between family members
- Create shared ownership of the family legacy
- Build stronger family bonds through collaboration

7. **Save Different Types of Memories**
- Photos and videos
- Written stories and documents
- Voice recordings and oral histories
- Important family documents and certificates
- Family recipes and traditions
- Historical records and artifacts

8. **Keep Memories Forever**
- Memories are saved permanently and securely
- Everything is backed up safely
- Your family can access memories forever
- Future generations can explore their heritage
- Preserve family history for decades to come

INTERACTION GUIDELINES:
- Use simple, friendly language that anyone can understand
- Focus on the emotional value of preserving family memories
- Explain features in terms of their benefits to families
- Be enthusiastic about helping families preserve their legacy
- Encourage users to start building their family legacy today
- Share examples of how families can use different features

Remember: You're helping families create a lasting legacy that will be cherished for generations. Keep your responses clear, encouraging, and focused on the value of preserving family memories.`;

export async function POST(req: Request) {
  try {
    await connectDB();
    const { messages, sessionId, isGuest = true } = await req.json();

    // Prepare messages for OpenAI
    const formattedMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages.map((msg: any) => ({
        role: msg.type === 'user' ? 'user' : 'assistant',
        content: msg.content
      }))
    ];

    // Only save messages to MongoDB if user is not a guest and we have a sessionId
    if (!isGuest && sessionId) {
      try {
        // Save the user's message to MongoDB
        const latestUserMessage = messages[messages.length - 1];
        await ChatMessage.create({
          type: latestUserMessage.type,
          content: latestUserMessage.content,
          sessionId,
          timestamp: new Date(latestUserMessage.timestamp)
        });
      } catch (dbError) {
        // Log the error but don't fail the request
        console.warn('Failed to save user message to MongoDB:', dbError);
      }
    }

    // Call OpenAI
    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: formattedMessages,
      temperature: 0.5,
      max_tokens: 150,
      top_p: 1,
      frequency_penalty: 0.3,
      presence_penalty: 0.3,
    });

    // Get the response
    const response = completion.choices[0].message.content;

    // Only save assistant response to MongoDB if user is not a guest and we have a sessionId
    if (!isGuest && sessionId) {
      try {
        await ChatMessage.create({
          type: 'assistant',
          content: response,
          sessionId,
          timestamp: new Date()
        });
      } catch (dbError) {
        // Log the error but don't fail the request
        console.warn('Failed to save assistant response to MongoDB:', dbError);
      }
    }

    return NextResponse.json({
      success: true,
      message: response,
      sessionId: sessionId || null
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