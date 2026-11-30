import mongoose, { Document, Model, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import dbConnect from '@/lib/dbConnect';

// Define the interface first
export interface IMedia extends Document {
  workspaceId: mongoose.Types.ObjectId;
  uploaderId: mongoose.Types.ObjectId;
  fileName: string;
  fileType: string;
  fileSize: number;
  contentType: 'image' | 'video' | 'document';
  arweaveId: string | null;
  arweaveUrl: string | null;
  uniqueIdentifier: string;
  metadata: {
    people: Array<{
      id: string;
      name: string;
    }>;
    date?: Date;
    location?: string;
    description?: string;
    story?: string;
    mongoFileId: string;
    pinataHash: string | null;
    pinataUrl: string | null;
    storage: 'arweave' | 'pinata' | 'mongodb';
    renderUrl: string;
  };
  status: 'processing' | 'completed' | 'failed';
  visibility: 'public' | 'private' | 'workspace-only';
  tags: string[];
  entityId?: string;
  entityName?: string;
  metadataTxId?: string;
  createdAt: Date;
  updatedAt: Date;
  url: string;
  uploadDate: Date;
}

const MediaSchema = new Schema({
  workspaceId: { type: Schema.Types.ObjectId, required: true },
  uploaderId: { type: Schema.Types.ObjectId, required: true },
  fileName: { type: String, required: true },
  fileType: { type: String, required: true },
  fileSize: { type: Number, required: true },
  contentType: { 
    type: String, 
    required: true,
    enum: ['image', 'video', 'document']
  },
  arweaveId: { type: String, default: null },
  arweaveUrl: { type: String, default: null },
  uniqueIdentifier: { 
    type: String, 
    default: () => uuidv4(),
    required: true 
  },
  metadata: {
    people: [{
      id: String,
      name: String
    }],
    date: Date,
    location: String,
    description: String,
    story: String,
    mongoFileId: { type: String, required: true },
    pinataHash: { type: String, default: null },
    pinataUrl: { type: String, default: null },
    storage: { 
      type: String, 
      required: true,
      enum: ['arweave', 'pinata', 'mongodb']
    },
    renderUrl: { type: String, required: true }
  },
  status: {
    type: String,
    required: true,
    enum: ['processing', 'completed', 'failed'],
    default: 'processing'
  },
  visibility: {
    type: String,
    required: true,
    enum: ['public', 'private', 'workspace-only'],
    default: 'private'
  },
  tags: [String],
  entityId: String,
  entityName: String,
  metadataTxId: String,
  url: { type: String, required: true },
  uploadDate: { type: Date, default: Date.now },
}, {
  timestamps: true
});

// Create indexes
MediaSchema.index({ workspaceId: 1 });
MediaSchema.index({ uniqueIdentifier: 1 }, { unique: true });
MediaSchema.index({ status: 1 });

export const mediaSchema = MediaSchema;

// Helper function to get the Media model
export function getMediaModel(): Model<IMedia> {
  try {
    // Try to get the existing model
    if (mongoose.models && mongoose.models.Media) {
      return mongoose.models.Media as Model<IMedia>;
    }
    
    // If the model doesn't exist, create it
    if (mongoose.connection.readyState === 1) {
      return mongoose.model<IMedia>('Media', MediaSchema);
    }
    
    // If mongoose is not connected, create a model that will be registered when connected
    return mongoose.model<IMedia>('Media', MediaSchema);
  } catch (error) {
    // If there's an error (like model already exists), return the existing model
    return mongoose.model<IMedia>('Media');
  }
}

// For backwards compatibility, but use getMediaModel() in new code
const Media = getMediaModel();
export default Media; 