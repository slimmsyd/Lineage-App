import mongoose, { Document, Model } from 'mongoose';
import FamilyRelationship from './FamilyRelationship';

interface IUser extends Document {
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

interface UserModel extends Model<IUser> {
  createPendingNFT(userId: string, inviterId: string, relationship: string, workspaceId: string): Promise<any>;
}

// Delete the existing model if it exists to allow schema modifications
if (mongoose.models.User) {
  delete mongoose.models.User;
}

interface IUserWorkspaceDocument extends Document {
  workspaceId: mongoose.Types.ObjectId;
  role: 'admin' | 'member';
  invitedBy?: mongoose.Types.ObjectId;
  relationshipToInviter?: string;
  joinedAt: Date;
  createFamilyRelationship(): Promise<void>;
}

const userWorkspaceSchema = new mongoose.Schema({
  workspaceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'member'],
    default: 'member'
  },
  invitedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  relationshipToInviter: {
    type: String,
    required: false,
    default: null,
    enum: [
      'mother', 'father',
      'son', 'daughter',
      'spouse',
      'brother', 'sister',
      'cousin',
      'aunt', 'uncle',
      'niece', 'nephew',
      'grandfather', 'grandmother',
      'grandson', 'granddaughter',
      'other',
      null
    ]
  },
  joinedAt: {
    type: Date,
    default: Date.now
  },
  entityId: {
    type: String,
    required: true
  },
  entityName: {
    type: String,
    required: true
  },
  metadataTxId: {
    type: String,
    required: true
  },
  type: {
    type: String,
    default: 'family'
  }
});

userWorkspaceSchema.methods = {
  async createFamilyRelationship() {
    if (this.invitedBy && this.relationshipToInviter) {
      await FamilyRelationship.create({
        workspaceId: this.workspaceId,
        fromUserId: this.parent().id,
        toUserId: this.invitedBy,
        relationType: this.relationshipToInviter
      });
    }
  }
};

// Add post-save middleware to create family relationship
userWorkspaceSchema.post('save', async function(this: IUserWorkspaceDocument) {
  if (this.invitedBy && this.relationshipToInviter) {
    await this.createFamilyRelationship();
  }
});

// Add NFT schema
const pendingRelationshipNFTSchema = new mongoose.Schema({
  inviterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  inviteeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  workspaceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true
  },
  relationship: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending_mint', 'minted', 'failed'],
    default: 'pending_mint'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const userSchema = new mongoose.Schema({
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
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  wallets: [{
    address: String,
    chain: String, // 'ethereum', 'polygon', etc.
    isVerified: Boolean,
    addedAt: Date
  }],
  primaryWallet: {
    type: String,
    required: false
  },
  pendingRelationshipNFTs: [pendingRelationshipNFTSchema]
});

// Add pre-save middleware to update the updatedAt field
userSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Add this static method to the User schema
userSchema.statics.createPendingNFT = async function(
  userId: string,
  inviterId: string, 
  relationship: string,
  workspaceId: string
) {
  return this.findByIdAndUpdate(userId, {
    $push: {
      pendingRelationshipNFTs: {
        inviterId,
        inviteeId: userId,
        workspaceId,
        relationship,
        status: 'pending_mint'
      }
    }
  });
};

const User = mongoose.models.User || mongoose.model<IUser, UserModel>('User', userSchema);

export default User; 