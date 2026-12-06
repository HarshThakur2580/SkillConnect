const mongoose = require('mongoose');

const projectMemberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      default: 'Contributor',
      trim: true,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const milestoneSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    dueDate: {
      type: Date,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    action: {
      type: String,
      required: true,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const announcementSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const reportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['open', 'resolved', 'dismissed'],
      default: 'open',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [800, 'Feedback cannot exceed 800 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      minlength: [15, 'Description must be at least 15 characters'],
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Project category is required'],
      enum: [
        'Web Development',
        'Mobile App',
        'AI & Machine Learning',
        'Data Science',
        'Blockchain & Web3',
        'IoT & Hardware',
        'Cybersecurity',
        'Game Development',
        'Hackathon',
        'Startup MVP',
        'Academic Research',
        'Open Source',
      ],
      default: 'Web Development',
    },
    requiredSkills: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one required skill must be specified',
      },
    },
    requiredRoles: {
      type: [String],
      default: ['Frontend Developer', 'Backend Developer'],
    },
    teamSize: {
      type: Number,
      required: true,
      min: [2, 'Team size must be at least 2'],
      max: [20, 'Team size cannot exceed 20'],
      default: 4,
    },
    members: {
      type: [projectMemberSchema],
      default: [],
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    deadline: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'completed', 'closed'],
      default: 'open',
    },
    projectImage: {
      type: String,
      default: '',
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    milestones: {
      type: [milestoneSchema],
      default: [],
    },
    activities: {
      type: [activitySchema],
      default: [],
    },
    announcements: {
      type: [announcementSchema],
      default: [],
    },
    reports: {
      type: [reportSchema],
      default: [],
    },
    reviews: {
      type: [reviewSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

projectSchema.index({ title: 'text', description: 'text', requiredSkills: 'text', category: 'text' });
projectSchema.index({ category: 1, status: 1, createdAt: -1 });
projectSchema.index({ creator: 1 });

projectSchema.virtual('availablePositions').get(function () {
  const count = Array.isArray(this.members) ? this.members.length : 0;
  return Math.max(0, this.teamSize - count);
});

projectSchema.virtual('reviewCount').get(function () {
  return Array.isArray(this.reviews) ? this.reviews.length : 0;
});

projectSchema.virtual('averageRating').get(function () {
  if (!Array.isArray(this.reviews) || this.reviews.length === 0) return 0;
  const total = this.reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0);
  return Math.round((total / this.reviews.length) * 10) / 10;
});

module.exports = mongoose.model('Project', projectSchema);
