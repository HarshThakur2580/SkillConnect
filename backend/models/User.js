const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
    },
    proficiency: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
  },
  { _id: false }
);

const previousProjectSchema = new mongoose.Schema(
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
    link: {
      type: String,
      trim: true,
      default: '',
    },
    techStack: [{ type: String, trim: true }],
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    college: {
      type: String,
      required: [true, 'College/University is required'],
      trim: true,
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
      trim: true,
    },
    branch: {
      type: String,
      required: [true, 'Branch/Major is required'],
      trim: true,
    },
    year: {
      type: String,
      required: [true, 'Year of study is required'],
      trim: true,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [800, 'Bio cannot exceed 800 characters'],
      default: '',
    },
    profileImage: {
      type: String,
      default: '',
    },
    skills: {
      type: [skillSchema],
      default: [],
    },
    interests: {
      type: [String],
      default: [],
    },
    socialLinks: {
      github: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      portfolio: { type: String, trim: true, default: '' },
    },
    previousProjects: {
      type: [previousProjectSchema],
      default: [],
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    status: {
      type: String,
      enum: ['active', 'suspended'],
      default: 'active',
    },
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpire: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

userSchema.index({ name: 'text', college: 'text', 'skills.name': 'text', interests: 'text' });
userSchema.index({ college: 1 });
userSchema.index({ role: 1, status: 1 });

userSchema.virtual('profileCompletion').get(function () {
  let score = 0;
  const checks = [
    Boolean(this.name),
    Boolean(this.email),
    Boolean(this.college && this.course && this.branch && this.year),
    Boolean(this.bio && this.bio.trim().length >= 15),
    Boolean(this.profileImage),
    Array.isArray(this.skills) && this.skills.length > 0,
    Array.isArray(this.interests) && this.interests.length > 0,
    Boolean(
      this.socialLinks &&
        (this.socialLinks.github || this.socialLinks.linkedin || this.socialLinks.portfolio)
    ),
    Array.isArray(this.previousProjects) && this.previousProjects.length > 0,
  ];
  checks.forEach((passed) => {
    if (passed) score += 1;
  });
  return Math.round((score / checks.length) * 100);
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
