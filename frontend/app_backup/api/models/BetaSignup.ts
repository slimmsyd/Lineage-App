import mongoose from 'mongoose';

const betaSignupSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true
  },
  name: String,
  phoneNumber: String,
  location: String,
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'prefer-not-to-say']
  },
  age: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Prevent duplicate model compilation
const BetaSignup = mongoose.models.BetaSignup || mongoose.model('BetaSignup', betaSignupSchema);

export default BetaSignup; 