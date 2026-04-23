const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true // One application per user
  },
  fullName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  city: String,
  linkedinUrl: String,
  portfolioUrl: String,
  position: {
    type: String,
    required: true
  },
  experience: {
    type: String,
    required: true
  },
  currentCompany: String,
  expectedSalary: String,
  noticePeriod: String,
  skills: String,
  whyJoin: String,
  achievements: String,
  availability: String,
  workPreference: String,
  relocate: String,
  references: String,
  cvPath: String,
  cvOriginalName: String,
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'shortlisted', 'rejected', 'hired'],
    default: 'pending'
  },
  submittedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Application', ApplicationSchema);

