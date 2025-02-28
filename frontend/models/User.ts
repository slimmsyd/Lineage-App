import mongoose, { Document, Model } from 'mongoose';

// Delete any existing model to allow for hot reloading
delete mongoose.models.User;

// Define interfaces
interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  profileImage?: string;
  occupation?: string;
  phoneNumber?: string;
  birthDay?: Date;
  maritalStatus?: 'single' | 'married' | 'divorced' | 'widowed';
  location?: string;
  bio?: string;
  interests?: string[];
  milestones?: Array<{
    date: Date;
    title: string;
    description: string;
    arweave_tx_id?: string;
  }>;
  familyRole?: string;
  contributions?: string[];
  role: 'user' | 'admin';
  familyConnections: Array<{
    relatedUserId: mongoose.Types.ObjectId | string;
    relationship: string;
    confirmed: boolean;
  }>;
  settings: {
    notifications: boolean;
    privacy: 'public' | 'private' | 'family-only';
  };
  primaryWorkspaceId?: mongoose.Types.ObjectId;
  workspaces: Array<{
    workspaceId: mongoose.Types.ObjectId;
    role: 'admin' | 'member';
    joinedAt: Date;
  }>;
  primaryWallet?: string;
  secondaryWallet?: string;
  createdAt: Date;
  updatedAt: Date;
  pendingRelationshipNFTs: Array<{
    inviterId: mongoose.Types.ObjectId;
    inviteeId: mongoose.Types.ObjectId;
    workspaceId: mongoose.Types.ObjectId;
    relationship: string;
    status: 'pending_mint' | 'minted' | 'failed';
    createdAt: Date;
  }>;
  lifeClock?: {
    initialCalculation: {
      calculatedAt: Date;
      totalDays: number;
      totalMonths: number;
      percentageComplete: number;
    };
    lastEmailSent?: Date;
    emailFrequency: 'daily' | 'weekly' | 'monthly';
    motivationalEmails: boolean;
  };
}

interface IUserMethods {
  createPendingRelationshipNFT(inviterId: string, relationship: string, workspaceId: string): Promise<void>;
}

type UserModel = Model<IUser, {}, IUserMethods>;

const familyConnectionSchema = new mongoose.Schema({
  relatedUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  relationship: {
    type: String,
    enum: [
      'parent', 'child', 'sibling', 'spouse', 'grandparent', 'grandchild', 
      'aunt-uncle', 'niece-nephew', 'cousin', 'brother', 'sister', 'son', 
      'daughter', 'mother', 'father'
    ],
    required: true
  },
  confirmed: {
    type: Boolean,
    default: false
  }
}, { _id: false });

const nftValidationRequestSchema = new mongoose.Schema({
  requestId: {
    type: String,
    required: true
  },
  nftTitle: {
    type: String,
    required: true
  },
  creatorAddress: {
    type: String,
    required: true
  },
  creatorName: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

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

const lifeClockSchema = new mongoose.Schema({
  initialCalculation: {
    calculatedAt: {
      type: Date,
      default: Date.now,
    },
    totalDays: Number,
    totalMonths: Number,
    percentageComplete: Number,
  },
  lastEmailSent: Date,
  emailFrequency: {
    type: String,
    enum: ['daily', 'weekly', 'monthly'],
    default: 'daily',
  },
  motivationalEmails: {
    type: Boolean,
    default: true,
  },
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email',
    ],
  },
  profileImage: {
    type: String,
    default: 'default.jpg',
  },
  occupation: {
    type: String,
    default: '',
  },
  phoneNumber: {
    type: String,
    default: '',
  },
  birthDay: {
    type: Date,
  },
  maritalStatus: {
    type: String,
    enum: ['single', 'married', 'divorced', 'widowed'],
    default: 'single',
  },
  location: {
    type: String,
    default: '',
  },
  bio: {
    type: String,
    default: '',
  },
  interests: [{
    type: String,
  }],
  milestones: [{
    date: {
      type: Date,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    arweave_tx_id: {
      type: String
    }
  }],
  familyRole: {
    type: String,
    default: '',
  },
  contributions: [{
    type: String,
  }],
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false,
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  settings: {
    notifications: {
      type: Boolean,
      default: true,
    },
    privacy: {
      type: String,
      enum: ['public', 'private', 'family-only'],
      default: 'family-only',
    },
  },
  ethnicity: {
    type: String,
    required: false,
  },
  rewardPoints: {
    type: Number,
    default: 0,
  },
  referralLink: {
    type: String,
    unique: true,
    sparse: true,
  },
  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  workspaces: [{
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace'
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
  familyConnections: [familyConnectionSchema],
  primaryWorkspaceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    default: null
  },
  primaryWallet: {
    type: String,
    default: null
  },
  secondaryWallet: {
    type: String,
    default: null
  },
  nftValidationRequests: [nftValidationRequestSchema],
  pendingRelationshipNFTs: [pendingRelationshipNFTSchema],
  joinedViaInvite: {
    inviterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace'
    },
    relationship: String,
    joinedAt: {
      type: Date,
      default: Date.now
    }
  },
  lifeClock: lifeClockSchema,
}, {
  timestamps: true
});

// Add a method to establish family connection
userSchema.methods.establishFamilyConnection = async function(relatedUserId: string, relationship: string) {
  // Add the connection to the current user
  if (!this.familyConnections) {
    this.familyConnections = [];
  }
  
  this.familyConnections.push({
    relatedUserId,
    relationship,
    confirmed: false
  });
  await this.save();

  // Get the inverse relationship
  const inverseRelationship = getInverseRelationship(relationship);
  
  // Add the inverse connection to the related user
  const relatedUser = await mongoose.model('User').findById(relatedUserId);
  if (relatedUser) {
    if (!relatedUser.familyConnections) {
      relatedUser.familyConnections = [];
    }
    
    relatedUser.familyConnections.push({
      relatedUserId: this._id,
      relationship: inverseRelationship,
      confirmed: false
    });
    await relatedUser.save();
  }
};

// Helper function to get inverse relationship
function getInverseRelationship(relationship: string): string {
  const inverseMap: { [key: string]: string } = {
    'parent': 'child',
    'child': 'parent',
    'sibling': 'sibling',
    'spouse': 'spouse',
    'grandparent': 'grandchild',
    'grandchild': 'grandparent',
    'aunt-uncle': 'niece-nephew',
    'niece-nephew': 'aunt-uncle',
    'cousin': 'cousin'
  };
  return inverseMap[relationship] || relationship;
}

// Define the method using statics instead of methods
userSchema.statics.createPendingNFT = async function(
  inviteeId: string, 
  inviterId: string, 
  relationship: string, 
  workspaceId: string
) {
  const nftData = {
    inviterId: new mongoose.Types.ObjectId(inviterId),
    inviteeId: new mongoose.Types.ObjectId(inviteeId),
    workspaceId: new mongoose.Types.ObjectId(workspaceId),
    relationship,
    status: 'pending_mint',
    createdAt: new Date(),
  };

  // Update both users atomically
  await Promise.all([
    // Update invitee
    this.findByIdAndUpdate(
      inviteeId,
      { $push: { pendingRelationshipNFTs: nftData } },
      { new: true }
    ),
    // Update inviter
    this.findByIdAndUpdate(
      inviterId,
      { $push: { pendingRelationshipNFTs: nftData } },
      { new: true }
    )
  ]);

  return nftData;
};

// Create and export the model
const User = mongoose.model<IUser, UserModel>('User', userSchema);
export default User; 