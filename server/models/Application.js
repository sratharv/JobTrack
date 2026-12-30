const mongoose = require('mongoose');

const STATUSES = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];
const JOB_TYPES = ['Full-time', 'Internship', 'Part-time', 'Contract'];

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: [true, 'Company is required'], trim: true, maxlength: 100 },
    role: { type: String, required: [true, 'Role is required'], trim: true, maxlength: 100 },
    location: { type: String, trim: true, default: '', maxlength: 100 },
    jobType: { type: String, enum: JOB_TYPES, default: 'Full-time' },
    status: { type: String, enum: STATUSES, default: 'Applied' },
    appliedDate: { type: Date, default: Date.now },
    interviewDate: { type: Date, default: null },
    salary: { type: String, trim: true, default: '', maxlength: 50 },
    jobLink: { type: String, trim: true, default: '', maxlength: 300 },
    notes: { type: String, trim: true, default: '', maxlength: 1000 },
    statusHistory: [
      {
        _id: false,
        status: { type: String, enum: STATUSES },
        changedAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

// Keep a timeline of every status change (Applied -> Interview -> Offer ...)
applicationSchema.pre('save', function () {
  if (this.isNew || this.isModified('status')) {
    this.statusHistory.push({ status: this.status });
  }
});

module.exports = mongoose.model('Application', applicationSchema);
module.exports.STATUSES = STATUSES;
module.exports.JOB_TYPES = JOB_TYPES;
