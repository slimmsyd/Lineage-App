import mongoose, { Document, Model, Schema } from 'mongoose';
import dbConnect from '@/lib/dbConnect';
import IMedia from '@/app/api/models/Media';

export interface IWorkspace extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  creatorId: mongoose.Types.ObjectId;
  members: Array<{
    userId: mongoose.Types.ObjectId;
    role: 'admin' | 'member';
    joinedAt: Date;
  }>;
  settings: {
    visibility: 'public' | 'private';
    allowMemberUploads: boolean;
    autoApproveUploads: boolean;
  };
  mediaCount: number;
  totalStorage: number; // in bytes
  createdAt: Date;
  updatedAt: Date;
}

export const workspaceSchema = new Schema({
  name: {
    type: String,
    required: [true, 'Please add a workspace name'],
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  creatorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['admin', 'member'],
      default: 'member'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  }],
  settings: {
    visibility: {
      type: String,
      enum: ['public', 'private'],
      default: 'private'
    },
    allowMemberUploads: {
      type: Boolean,
      default: true
    },
    autoApproveUploads: {
      type: Boolean,
      default: true
    }
  },
  mediaCount: {
    type: Number,
    default: 0
  },
  totalStorage: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Add indexes
workspaceSchema.index({ creatorId: 1 });
workspaceSchema.index({ 'members.userId': 1 });
workspaceSchema.index({ 'settings.visibility': 1 });

// This is the key change - using a different pattern for model initialization
const Workspace = (mongoose.models?.Workspace || mongoose.model<IWorkspace>('Workspace', workspaceSchema)) as Model<IWorkspace>;

export default Workspace;

// Export a function to ensure connection before operations
export async function getWorkspaceModel(): Promise<Model<IWorkspace>> {
  await dbConnect();
  if (!mongoose.models.Workspace) {
    return mongoose.model<IWorkspace>('Workspace', workspaceSchema);
  }
  return mongoose.models.Workspace as Model<IWorkspace>;
} 