const User = require('../models/User');
const Project = require('../models/Project');
const Team = require('../models/Team');
const CollaborationRequest = require('../models/CollaborationRequest');
const Notification = require('../models/Notification');
const { calculateTeammateMatch, calculateProjectMatch } = require('../services/matchingService');
const { uploadImage } = require('../services/uploadService');

// GET /api/users
const getUsers = async (req, res, next) => {
  try {
    const {
      search = '',
      skill = '',
      college = '',
      proficiency = '',
      interest = '',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = { role: 'student', status: 'active' };
    if (req.user) {
      filter._id = { $ne: req.user._id };
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { college: regex },
        { bio: regex },
        { 'skills.name': regex },
        { interests: regex },
      ];
    }

    if (college.trim()) {
      filter.college = new RegExp(college.trim(), 'i');
    }

    if (skill.trim() && proficiency.trim()) {
      filter.skills = {
        $elemMatch: {
          name: new RegExp(skill.trim(), 'i'),
          proficiency: proficiency.trim(),
        },
      };
    } else if (skill.trim()) {
      filter['skills.name'] = new RegExp(skill.trim(), 'i');
    } else if (proficiency.trim()) {
      filter['skills.proficiency'] = proficiency.trim();
    }

    if (interest.trim()) {
      filter.interests = new RegExp(interest.trim(), 'i');
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      User.countDocuments(filter),
    ]);

    const enriched = users.map((u) => {
      const obj = u.toObject({ virtuals: true });
      if (req.user) {
        obj.matchInfo = calculateTeammateMatch(req.user, obj);
      }
      return obj;
    });

    res.json({
      success: true,
      users: enriched,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/users/recommendations
const getRecommendations = async (req, res, next) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const myProjects = await Project.find({
      creator: req.user._id,
      status: { $in: ['open', 'in_progress'] },
    }).select('requiredSkills members');

    const neededSkills = [];
    myProjects.forEach((p) => {
      if (Array.isArray(p.requiredSkills)) {
        neededSkills.push(...p.requiredSkills);
      }
    });

    const candidates = await User.find({
      _id: { $ne: req.user._id },
      role: 'student',
      status: 'active',
    })
      .select('-password')
      .limit(60);

    const scored = candidates
      .map((candidate) => {
        const obj = candidate.toObject({ virtuals: true });
        const matchInfo = calculateTeammateMatch(currentUser, obj, neededSkills);
        return {
          ...obj,
          matchInfo,
        };
      })
      .sort((a, b) => b.matchInfo.matchPercentage - a.matchInfo.matchPercentage)
      .slice(0, 8);

    res.json({
      success: true,
      recommendations: scored,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/users/dashboard
const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const currentUser = await User.findById(userId);

    const [
      totalProjects,
      pendingReceivedRequests,
      pendingSentRequests,
      activeTeams,
      recentNotifications,
      openProjects,
      candidates,
    ] = await Promise.all([
      Project.countDocuments({
        $or: [{ creator: userId }, { 'members.user': userId }],
      }),
      CollaborationRequest.countDocuments({ receiver: userId, status: 'pending' }),
      CollaborationRequest.countDocuments({ sender: userId, status: 'pending' }),
      Team.countDocuments({ members: userId, status: 'active' }),
      Notification.find({ recipient: userId }).sort({ createdAt: -1 }).limit(6),
      Project.find({
        status: 'open',
        creator: { $ne: userId },
        'members.user': { $ne: userId },
      })
        .populate('creator', 'name college profileImage')
        .sort({ createdAt: -1 })
        .limit(20),
      User.find({
        _id: { $ne: userId },
        role: 'student',
        status: 'active',
      })
        .select('-password')
        .limit(25),
    ]);

    const recommendedProjects = openProjects
      .map((proj) => {
        const obj = proj.toObject({ virtuals: true });
        obj.matchInfo = calculateProjectMatch(currentUser.skills, obj.requiredSkills);
        return obj;
      })
      .sort((a, b) => b.matchInfo.matchPercentage - a.matchInfo.matchPercentage)
      .slice(0, 4);

    const recommendedStudents = candidates
      .map((cand) => {
        const obj = cand.toObject({ virtuals: true });
        obj.matchInfo = calculateTeammateMatch(currentUser, obj);
        return obj;
      })
      .sort((a, b) => b.matchInfo.matchPercentage - a.matchInfo.matchPercentage)
      .slice(0, 4);

    res.json({
      success: true,
      dashboard: {
        profileCompletion: currentUser.profileCompletion,
        stats: {
          totalProjects,
          pendingRequests: pendingReceivedRequests + pendingSentRequests,
          pendingReceivedRequests,
          pendingSentRequests,
          activeTeams,
        },
        recommendedProjects,
        recommendedStudents,
        recentNotifications,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/users/:id
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    const projects = await Project.find({
      $or: [{ creator: user._id }, { 'members.user': user._id }],
    })
      .select('title category status requiredSkills teamSize members createdAt')
      .sort({ createdAt: -1 })
      .limit(10);

    const userObj = user.toObject({ virtuals: true });
    if (req.user && req.user._id.toString() !== user._id.toString()) {
      userObj.matchInfo = calculateTeammateMatch(req.user, userObj);
    }

    res.json({
      success: true,
      user: userObj,
      projects,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/profile
const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'college',
      'course',
      'branch',
      'year',
      'bio',
      'profileImage',
      'skills',
      'interests',
      'socialLinks',
      'previousProjects',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Array.isArray(updates.skills)) {
      updates.skills = updates.skills
        .filter((s) => s && s.name && String(s.name).trim())
        .map((s) => ({
          name: String(s.name).trim(),
          proficiency: ['Beginner', 'Intermediate', 'Advanced'].includes(s.proficiency)
            ? s.proficiency
            : 'Intermediate',
        }));
    }

    if (Array.isArray(updates.interests)) {
      updates.interests = [
        ...new Set(updates.interests.map((i) => String(i).trim()).filter(Boolean)),
      ];
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toObject({ virtuals: true }),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/users/profile/image
const uploadProfileImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select an image file.' });
    }

    const imageUrl = await uploadImage(req.file, 'skillconnect/profiles');
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profileImage: imageUrl },
      { new: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile picture uploaded successfully.',
      profileImage: imageUrl,
      user: user.toObject({ virtuals: true }),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  getRecommendations,
  getDashboardSummary,
  getUserById,
  updateProfile,
  uploadProfileImage,
};
