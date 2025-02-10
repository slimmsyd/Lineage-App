import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['user', 'assistant'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  userId: {
    type: String,
    required: false
  },
  sessionId: {
    type: String,
    required: true,
    index: true
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    required: false
  }
}, {
  timestamps: true
});

export default mongoose.models.ChatMessage || mongoose.model('ChatMessage', chatMessageSchema); 