import mongoose from 'mongoose';

// Delete the existing model if it exists to allow schema modifications
if (mongoose.models.User) {
  delete mongoose.models.User;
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
      'child', 'parent',
      'spouse',
      'sibling',
      'cousin',
      'aunt', 'uncle',
      'niece', 'nephew',
      'grandparent', 'grandchild',
      'other',
      null
    ]
  },
  familyRelations: [{
    relatedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    relationshipType: {
      type: String,
      required: true,
      enum: [
        'parent', 'child',
        'sibling',
        'spouse',
        'cousin',
        'aunt', 'uncle',
        'niece', 'nephew',
        'grandparent', 'grandchild',
        'other'
      ]
    }
  }],
  joinedAt: {
    type: Date,
    default: Date.now
  }
});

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
  contributions: [{
    type: String
  }],
  settings: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  workspaces: [userWorkspaceSchema],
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
  }
});

// Add pre-save middleware to update the updatedAt field
userSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

export default User; 