import mongoose from 'mongoose';

async function connectToDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env');
  }
  if (mongoose.connections[0].readyState) return;
  await mongoose.connect(uri);
}

export default connectToDatabase;
