const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Please select a star rating between 1 and 5.'],
      min: [1, 'Rating must be at least 1 star.'],
      max: [5, 'Rating cannot exceed 5 stars.'],
    },
    category: {
      type: String,
      enum: [
        'Platform Experience',
        'Skill Matching',
        'Team Collaboration',
        'UI/UX Design',
        'Feature Request',
      ],
      default: 'Platform Experience',
    },
    message: {
      type: String,
      required: [true, 'Feedback message is required.'],
      trim: true,
      minlength: [5, 'Feedback must be at least 5 characters.'],
      maxlength: [1000, 'Feedback cannot exceed 1000 characters.'],
    },
  },
  {
    timestamps: true,
  }
);

feedbackSchema.index({ createdAt: -1 });
feedbackSchema.index({ user: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
