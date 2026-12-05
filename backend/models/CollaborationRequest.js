const mongoose = require('mongoose');

const collaborationRequestSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    type: {
      type: String,
      enum: ['join_project', 'invite_student'],
      default: 'join_project',
    },
    roleRequested: {
      type: String,
      trim: true,
      default: 'Contributor',
    },
    message: {
      type: String,
      trim: true,
      maxlength: [1000, 'Message cannot exceed 1000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'cancelled'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

collaborationRequestSchema.index({ sender: 1, receiver: 1, project: 1, status: 1 });
collaborationRequestSchema.index({ receiver: 1, status: 1, createdAt: -1 });
collaborationRequestSchema.index({ sender: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('CollaborationRequest', collaborationRequestSchema);
