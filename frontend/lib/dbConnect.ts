import mongoose from 'mongoose';

// console.log('Current NODE_ENV:', process.env.NODE_ENV);
// console.log('Current working directory:', process.cwd());
// console.log('All environment variables:', Object.keys(process.env));

const MONGODB_URI = process.env.MONGODB_URI;
console.log('MONGODB_URI value:', MONGODB_URI);

if (!MONGODB_URI) {
  throw new Error(
    'Please define the MONGODB_URI environment variable inside .env or .env.local\n' +
    'Make sure you have restarted the development server after adding the variable.'
  );
}

async function dbConnect() {
  try {
    if (mongoose.connection.readyState >= 1) {
      return;
    }
    
    await mongoose.connect(MONGODB_URI as string);
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
}

export default dbConnect; 