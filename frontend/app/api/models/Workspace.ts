import mongoose from 'mongoose';

const workspaceMemberSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true,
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
});

const workspaceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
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
  },
  type: {
    type: String,
    default: 'family'
  },
  members: [workspaceMemberSchema],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
  
}, {
  strict: true
});

workspaceSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  console.log('About to save workspace with data:', this.toObject());
  next();
});

delete mongoose.models.Workspace;
const Workspace = mongoose.model('Workspace', workspaceSchema);

export default Workspace; 