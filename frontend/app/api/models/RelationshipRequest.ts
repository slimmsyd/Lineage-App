import mongoose from 'mongoose';

const relationshipRequestSchema = new mongoose.Schema({
  fromUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  toUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  relationship: {
    type: String,
    required: true,
    enum: [
      'mother', 'father',
      'son', 'daughter',
      'spouse',
      'brother', 'sister',
      'sibling',
      'cousin',
      'aunt', 'uncle',
      'niece', 'nephew',
      'grandfather', 'grandmother',
      'grandson', 'granddaughter'
    ]
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.models.RelationshipRequest || 
  mongoose.model('RelationshipRequest', relationshipRequestSchema); 