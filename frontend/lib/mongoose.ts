import mongoose from 'mongoose';
import { mediaSchema } from '@/app/api/models/Media';
import { workspaceSchema } from '@/app/api/models/Workspace';
import { userSchema } from '@/app/api/models/User';

function requireMongoUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env');
  }
  return uri;
}

export async function connectToDatabase() {
  const uri = requireMongoUri();
  try {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(uri);
      console.log('Connected to MongoDB');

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