import mongoose from 'mongoose';

const supportTicketSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['BUG', 'FEATURE_REQUEST', 'IMPROVEMENT'],
    required: true,
  },
  priority: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH'],
    default: 'MEDIUM',
  },
  status: {
    type: String,
    enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'],
    default: 'OPEN',
  },
  submittedBy: {
    type: String,
    required: true,
  },
  submitterName: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Delete the model if it exists to force recompilation
if (mongoose.models.SupportTicket) {
  delete mongoose.models.SupportTicket;
}

export default mongoose.model('SupportTicket', supportTicketSchema); 