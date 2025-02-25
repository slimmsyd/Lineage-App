import mongoose from 'mongoose';
import { mediaSchema } from '@/app/api/models/Media';
import { workspaceSchema } from '@/app/api/models/Workspace';
import { userSchema } from '@/app/api/models/User';

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env');
}

export async function connectToDatabase() {
  try {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(MONGODB_URI);
      console.log('Connected to MongoDB');
      
      // Initialize models
      if (!mongoose.models.Media) {
        mongoose.model('Media', mediaSchema);
      }
      if (!mongoose.models.Workspace) {
        mongoose.model('Workspace', workspaceSchema);
      }
      if (!mongoose.models.User) {
        mongoose.model('User', userSchema);
      }
    }
    return mongoose.connection;
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    throw error;
  }
} 