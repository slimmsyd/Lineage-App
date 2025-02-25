import mongoose, { Document, Model, Schema } from 'mongoose';
import dbConnect from '@/lib/dbConnect';

// Define the interface first
export interface IMedia extends Document {
  workspaceId: mongoose.Types.ObjectId;
  uploaderId: mongoose.Types.ObjectId;
  fileName: string;
  fileType: string;
  fileSize: number;
  contentType: 'image' | 'video' | 'document';
  arweaveId: string;
  arweaveUrl: string;
  metadata: {
    people: Array<{
      id: string;
      name: string;
    }>;
    date?: Date;
    location?: string;
    description?: string;
    story?: string;
  };
  status: 'processing' | 'completed' | 'failed';
  visibility: 'public' | 'private' | 'workspace-only';
  tags: string[];
  entityId?: string;    // ArDrive specific
  entityName?: string;  // ArDrive specific
  metadataTxId?: string; // ArDrive specific
  createdAt: Date;
  updatedAt: Date;
}

export const mediaSchema = new Schema({
  workspaceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true,
    index: true
  },
  uploaderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  fileName: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  contentType: {
    type: String,
    enum: ['image', 'video', 'document'],
    required: true
  },
  arweaveId: {
    type: String,
    required: true,
    unique: true
  },
  arweaveUrl: {
    type: String,
    required: true
  },
  metadata: {
    people: [{
      id: {
        type: String,
        required: true
      },
      name: {
        type: String,
        required: true
      }
    }],
    date: Date,
    location: String,
    description: String,
    story: String
  },
  status: {
    type: String,
    enum: ['processing', 'completed', 'failed'],
    default: 'processing'
  },
  visibility: {
    type: String,
    enum: ['public', 'private', 'workspace-only'],
    default: 'workspace-only'
  },
  tags: [{
    type: String
  }],
  // ArDrive specific fields
  entityId: {
    type: String,
    required: false
  },
  entityName: {
    type: String,
    required: false
  },
  metadataTxId: {
    type: String,
    required: false
  }
}, {
  timestamps: true
});

// Add indexes for common queries
mediaSchema.index({ workspaceId: 1, createdAt: -1 });
mediaSchema.index({ uploaderId: 1, createdAt: -1 });
mediaSchema.index({ contentType: 1 });
mediaSchema.index({ 'metadata.date': 1 });
mediaSchema.index({ tags: 1 });

let Media: Model<IMedia>;

try {
  // Check if the model is already defined
  Media = mongoose.models.Media as Model<IMedia>;
} catch {
  // If not, define it
  Media = mongoose.model<IMedia>('Media', mediaSchema);
}

export default Media;

// Export a function to ensure connection before operations
export async function getMediaModel(): Promise<Model<IMedia>> {
  await dbConnect();
  return Media;
} 