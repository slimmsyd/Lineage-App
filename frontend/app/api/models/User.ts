import mongoose, { Document, Model, Schema } from 'mongoose';
import dbConnect from '@/lib/dbConnect';
import FamilyRelationship from './FamilyRelationship';
import Media from './Media';

// Define Media interface if not already defined elsewhere
interface IMedia extends Document {
  id: string;
  url: string;
  filename: string;
  contentType: string;
  uploadDate: Date;
  metadata?: any;
}

// Define Media Schema if not already defined elsewhere
const MediaSchema = new Schema({
  url: String,
  filename: String,
  contentType: String,
  uploadDate: { type: Date, default: Date.now },
  metadata: Schema.Types.Mixed
});

// Create or get the Media model
const MediaModel = mongoose.models.Media || mongoose.model<IMedia>('Media', MediaSchema);

export interface IUser extends Document {
  email: string;
  password?: string;
  name: string;
  profileImage?: string;
  occupation?: string;
  phoneNumber?: string;
  birthDay?: Date;
  gender?: string;
  maritalStatus?: string;
  location?: string;
  bio?: string;
  interests?: string[];
  favs: string[];
  favorites: mongoose.Types.ObjectId[];
  milestones?: Array<{ date: Date; title: string; description: string }>;
  familyRole?: string;
  familyConnections: Array<{
    relatedUserId: mongoose.Types.ObjectId;
    relationship: string;
    confirmed: boolean;
  }>;
  contributions?: string[];
  settings?: Map<string, any>;
  workspaces: Array<{
    workspaceId: mongoose.Types.ObjectId;
    role: string;
    joinedAt: Date;
  }>;
  primaryWorkspaceId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  wallets: Array<{
    address: string;
    chain: string;
    isVerified: boolean;
    addedAt: Date;
  }>;
  primaryWallet?: string;
  pendingRelationshipNFTs: Array<{
    inviterId: mongoose.Types.ObjectId;
    inviteeId: mongoose.Types.ObjectId;
    workspaceId: mongoose.Types.ObjectId;
    relationship: string;
    status: string;
    createdAt: Date;
  }>;
}

export interface IUserModel extends Model<IUser> {
  createPendingNFT(userId: string, inviterId: string, relationship: string, workspaceId: string): Promise<any>;
}

export const userSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: false // Optional because of Google sign in
  },
  name: {
    type: String,
    required: true
  },
  profileImage: String,
  occupation: String,
  phoneNumber: String,
  birthDay: Date,
  gender: {
    type: String,
    enum: ['male', 'female', 'non-binary', 'other', 'prefer-not-to-say']
  },
  maritalStatus: {
    type: String,
    enum: ['single', 'married', 'divorced', 'widowed']
  },
  location: String,
  bio: String,
  interests: [String],
  favs: [String],
  favorites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Media'
  }],
  milestones: [{
    date: Date,
    title: String,
    description: String
  }],
  familyRole: String,
  familyConnections: [{
    relatedUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    relationship: {
      type: String,
      enum: [
        'mother', 'father', 'parent',
        'son', 'daughter', 'child',
        'spouse',
        'brother', 'sister', 'sibling',
        'cousin',
        'aunt', 'uncle',
        'niece', 'nephew',
        'grandfather', 'grandmother',
        'grandson', 'granddaughter'
      ]
    },
    confirmed: {
      type: Boolean,
      default: false
    }
  }],
  contributions: [{
    type: String
  }],
  settings: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  workspaces: [{
    workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace' },
    role: { type: String, enum: ['admin', 'member'], default: 'member' },
    joinedAt: { type: Date, default: Date.now }
  }],
  primaryWorkspaceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace'
  },
  wallets: [{
    address: String,
    chain: String,
    isVerified: { type: Boolean, default: false },
    addedAt: { type: Date, default: Date.now }
  }],
  primaryWallet: String,
  pendingRelationshipNFTs: [{
    inviterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    inviteeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace' },
    relationship: String,
    status: {
      type: String,
      enum: ['pending_mint', 'minted', 'failed'],
      default: 'pending_mint'
    },
    createdAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true,
  strict: false  // Allow adding fields not in schema
});

// Add any methods or middleware here
userSchema.pre('init', function() {
  if (!this.favorites) {
    this.favorites = [];
  }
});

userSchema.pre('save', function() {
  if (!this.favorites) {
    this.favorites = [];
  }
});

// Ensure favorites is always selected
userSchema.pre(/^find/, function() {
  this.select('+favorites');
});

userSchema.statics.createPendingNFT = async function(
  userId: string,
  inviterId: string,
  relationship: string,
  workspaceId: string
) {
  // Implementation here
};

// Get the model
const User = (mongoose.models.User || mongoose.model<IUser, IUserModel>('User', userSchema)) as IUserModel;

export default User;

// Export a function to ensure connection before operations
export async function getUserModel(): Promise<IUserModel> {
  await dbConnect();
  return User as IUserModel;
} 