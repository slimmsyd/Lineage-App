import mongoose from 'mongoose';

function requireMongoUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      'Please define the MONGODB_URI environment variable inside .env or .env.local\n' +
      'Make sure you have restarted the development server after adding the variable.'
    );
  }
  return uri;
}

async function dbConnect() {
  const uri = requireMongoUri();
  try {
    if (mongoose.connection.readyState >= 1) {
      return;
    }

    await mongoose.connect(uri);
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
}

export default dbConnect; 