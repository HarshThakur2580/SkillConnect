const Project = require('../models/Project');
const Team = require('../models/Team');
const CollaborationRequest = require('../models/CollaborationRequest');
const { calculateProjectMatch } = require('../services/matchingService');
const { uploadImage } = require('../services/uploadService');
const { createNotification } = require('../services/notificationService');

// GET /api/projects
const getProjects = async (req, res, next) => {
  try {
    const {
      search = '',
      skill = '',
      category = '',
      status = '',
      availablePositions = '',
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};

    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { requiredSkills: regex },
        { requiredRoles: regex },
      ];
    }

    if (skill.trim()) {
      filter.requiredSkills = new RegExp(skill.trim(), 'i');
    }

    if (category.trim()) {
      filter.category = category.trim();
    }

    if (status.trim()) {
      filter.status = status.trim();
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));

    let projects = await Project.find(filter)
      .populate('creator', 'name email college course branch year profileImage')
      .populate('members.user', 'name college profileImage skills')
      .sort({ createdAt: -1 });

    let enriched = projects.map((proj) => {
      const obj = proj.toObject({ virtuals: true });
      if (req.user) {
        obj.matchInfo = calculateProjectMatch(req.user.skills, obj.requiredSkills);
      }
      return obj;
    });

    if (availablePositions === 'true' || availablePositions === 'open') {
      enriched = enriched.filter((p) => p.availablePositions > 0);
    } else if (Number(availablePositions) > 0) {
      enriched = enriched.filter((p) => p.availablePositions >= Number(availablePositions));
    }

    if (sort === 'relevance' && req.user) {
      enriched.sort((a, b) => {
        const scoreA = a.matchInfo?.matchPercentage ?? 0;
        const scoreB = b.matchInfo?.matchPercentage ?? 0;
        if (scoreB !== scoreA) return scoreB - scoreA;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
    }

    const total = enriched.length;
    const paginated = enriched.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    res.json({
      success: true,
      projects: paginated,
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

// GET /api/projects/recommended
const getRecommendedProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({
      status: { $in: ['open', 'in_progress'] },
      creator: { $ne: req.user._id },
      'members.user': { $ne: req.user._id },
    })
      .populate('creator', 'name college profileImage')
      .populate('members.user', 'name profileImage')
      .sort({ createdAt: -1 })
      .limit(40);

    const ranked = projects
      .map((proj) => {
        const obj = proj.toObject({ virtuals: true });
        obj.matchInfo = calculateProjectMatch(req.user.skills, obj.requiredSkills);
        return obj;
      })
      .filter((p) => p.availablePositions > 0)
      .sort((a, b) => b.matchInfo.matchPercentage - a.matchInfo.matchPercentage)
      .slice(0, 10);

    res.json({
      success: true,
      projects: ranked,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/projects/my
const getMyProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({
      $or: [{ creator: req.user._id }, { 'members.user': req.user._id }],
    })
      .populate('creator', 'name college profileImage')
      .populate('members.user', 'name college profileImage skills')
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      projects: projects.map((p) => p.toObject({ virtuals: true })),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/projects/:id
const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('creator', 'name email college course branch year profileImage skills socialLinks')
      .populate('members.user', 'name email college branch year profileImage skills')
      .populate('milestones.assignedTo', 'name profileImage')
      .populate('activities.user', 'name profileImage')
      .populate('announcements.author', 'name profileImage')
      .populate('reviews.user', 'name college profileImage');

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const obj = project.toObject({ virtuals: true });
    if (req.user) {
      obj.matchInfo = calculateProjectMatch(req.user.skills, obj.requiredSkills);
    }

    const team = await Team.findOne({ project: project._id })
      .populate('leader', 'name profileImage')
      .populate('members', 'name college profileImage skills');

    let applicants = [];
    if (req.user && project.creator._id.toString() === req.user._id.toString()) {
      applicants = await CollaborationRequest.find({
        project: project._id,
        type: 'join_project',
      })
        .populate('sender', 'name email college course branch year profileImage skills')
        .sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      project: obj,
      team,
      applicants,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/projects
const createProject = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      requiredSkills,
      requiredRoles,
      teamSize,
      deadline,
      projectImage,
    } = req.body;

    const skillsArr = Array.isArray(requiredSkills)
      ? requiredSkills.map((s) => String(s).trim()).filter(Boolean)
      : String(requiredSkills || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const rolesArr = Array.isArray(requiredRoles)
      ? requiredRoles.map((r) => String(r).trim()).filter(Boolean)
      : String(requiredRoles || '')
          .split(',')
          .map((r) => r.trim())
          .filter(Boolean);

    const project = await Project.create({
      title: title.trim(),
      description: description.trim(),
      category: category || 'Web Development',
      requiredSkills: skillsArr,
      requiredRoles: rolesArr.length ? rolesArr : ['Team Leader', 'Developer'],
      teamSize: Number(teamSize) || 4,
      deadline: deadline ? new Date(deadline) : undefined,
      projectImage: projectImage || '',
      creator: req.user._id,
      members: [{ user: req.user._id, role: 'Team Leader' }],
      activities: [
        {
          user: req.user._id,
          action: `Created project "${title.trim()}"`,
        },
      ],
    });

    // Automatically initialize the associated Team with creator as leader
    await Team.create({
      project: project._id,
      name: `${project.title} Team`,
      leader: req.user._id,
      members: [req.user._id],
      memberRoles: [
        {
          user: req.user._id,
          role: 'Team Leader',
          responsibilities: 'Project architecture, coordination, and delivery',
        },
      ],
      progress: 0,
      status: 'active',
    });

    const populated = await Project.findById(project._id)
      .populate('creator', 'name college profileImage')
      .populate('members.user', 'name profileImage');

    res.status(201).json({
      success: true,
      message: 'Project created successfully.',
      project: populated.toObject({ virtuals: true }),
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/projects/:id
const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    if (
      project.creator.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Only the project creator can edit this project.',
      });
    }

    const updatable = [
      'title',
      'description',
      'category',
      'requiredSkills',
      'requiredRoles',
      'teamSize',
      'deadline',
      'status',
      'projectImage',
      'progress',
    ];

    updatable.forEach((field) => {
      if (req.body[field] !== undefined) {
        project[field] = req.body[field];
      }
    });

    if (req.body.teamSize !== undefined) {
      const parsedSize = parseInt(req.body.teamSize, 10);
      const minAllowed = Math.max(2, project.members.length);
      if (!Number.isFinite(parsedSize) || parsedSize < minAllowed || parsedSize > 20) {
        return res.status(400).json({
          success: false,
          message: `Team size must be between ${minAllowed} and 20.`,
        });
      }
      project.teamSize = parsedSize;
    }

    project.activities.unshift({
      user: req.user._id,
      action: 'Updated project details',
    });
    project.activities = project.activities.slice(0, 30);

    await project.save();

    if (req.body.progress !== undefined) {
      await Team.findOneAndUpdate(
        { project: project._id },
        { progress: project.progress }
      );
    }

    const populated = await Project.findById(project._id)
      .populate('creator', 'name college profileImage')
      .populate('members.user', 'name college profileImage');

    res.json({
      success: true,
      message: 'Project updated successfully.',
      project: populated.toObject({ virtuals: true }),
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/projects/:id
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    if (
      project.creator.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Only the project creator or an administrator can delete this project.',
      });
    }

    await Promise.all([
      Team.deleteOne({ project: project._id }),
      CollaborationRequest.deleteMany({ project: project._id }),
      project.deleteOne(),
    ]);

    res.json({
      success: true,
      message: 'Project deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/projects/:id/image
const uploadProjectImage = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    if (project.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to upload project image.' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select an image file.' });
    }

    const imageUrl = await uploadImage(req.file, 'skillconnect/projects');
    project.projectImage = imageUrl;
    await project.save();

    res.json({
      success: true,
      message: 'Project image uploaded.',
      projectImage: imageUrl,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/projects/:id/progress
const updateProjectProgress = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const isMember = project.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (!isMember && project.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only team members can update progress.' });
    }

    const progress = Math.min(100, Math.max(0, Number(req.body.progress) || 0));
    project.progress = progress;
    if (req.body.status && ['open', 'in_progress', 'completed', 'closed'].includes(req.body.status)) {
      project.status = req.body.status;
    } else if (progress === 100) {
      project.status = 'completed';
    }

    project.activities.unshift({
      user: req.user._id,
      action: `Updated project progress to ${progress}%`,
    });
    project.activities = project.activities.slice(0, 30);
    await project.save();

    await Team.findOneAndUpdate(
      { project: project._id },
      { progress, ...(progress === 100 ? { status: 'completed' } : {}) }
    );

    res.json({
      success: true,
      message: 'Project progress updated.',
      progress: project.progress,
      status: project.status,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/projects/:id/milestones
const addMilestone = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const isMember = project.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (!isMember && project.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only team members can add milestones.' });
    }

    const { title, description, dueDate, assignedTo } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Milestone title is required.' });
    }

    project.milestones.push({
      title: title.trim(),
      description: description?.trim() || '',
      dueDate: dueDate ? new Date(dueDate) : undefined,
      assignedTo: assignedTo || undefined,
    });

    project.activities.unshift({
      user: req.user._id,
      action: `Added milestone "${title.trim()}"`,
    });
    project.activities = project.activities.slice(0, 30);
    await project.save();

    const populated = await Project.findById(project._id).populate(
      'milestones.assignedTo',
      'name profileImage'
    );

    res.status(201).json({
      success: true,
      message: 'Milestone added.',
      milestones: populated.milestones,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/projects/:id/milestones/:milestoneId
const toggleMilestone = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const isMember = project.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (!isMember && project.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only team members can update milestones.' });
    }

    const milestone = project.milestones.id(req.params.milestoneId);
    if (!milestone) {
      return res.status(404).json({ success: false, message: 'Milestone not found.' });
    }

    milestone.completed =
      req.body.completed !== undefined ? Boolean(req.body.completed) : !milestone.completed;

    // Recalculate progress automatically from milestones if any exist
    if (project.milestones.length > 0) {
      const done = project.milestones.filter((m) => m.completed).length;
      project.progress = Math.round((done / project.milestones.length) * 100);
      await Team.findOneAndUpdate({ project: project._id }, { progress: project.progress });
    }

    project.activities.unshift({
      user: req.user._id,
      action: `${milestone.completed ? 'Completed' : 'Reopened'} milestone "${milestone.title}"`,
    });
    project.activities = project.activities.slice(0, 30);
    await project.save();

    res.json({
      success: true,
      milestones: project.milestones,
      progress: project.progress,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/projects/:id/announcements
const postAnnouncement = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const isMember = project.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (!isMember && project.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only team members can post announcements.' });
    }

    const message = String(req.body.message || '').trim();
    if (!message) {
      return res.status(400).json({ success: false, message: 'Announcement message is required.' });
    }

    project.announcements.unshift({
      author: req.user._id,
      message,
    });
    project.activities.unshift({
      user: req.user._id,
      action: 'Posted a project announcement',
    });
    await project.save();

    // Notify all other project members
    const io = req.app.get('io');
    const recipients = project.members
      .map((m) => m.user.toString())
      .filter((id) => id !== req.user._id.toString());

    await Promise.all(
      recipients.map((recipientId) =>
        createNotification(
          {
            recipient: recipientId,
            sender: req.user._id,
            message: `New announcement in "${project.title}": ${message.slice(0, 80)}`,
            type: 'project_announcement',
            link: `/projects/${project._id}`,
          },
          io
        )
      )
    );

    const populated = await Project.findById(project._id).populate(
      'announcements.author',
      'name profileImage'
    );

    res.status(201).json({
      success: true,
      message: 'Announcement posted.',
      announcements: populated.announcements,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/projects/:id/report
const reportProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const reason = String(req.body.reason || '').trim();
    if (!reason || reason.length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a reason (at least 5 characters).',
      });
    }

    project.reports.push({
      reporter: req.user._id,
      reason,
    });
    await project.save();

    res.status(201).json({
      success: true,
      message: 'Project has been reported for administrator review.',
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/projects/:id/reviews
const addOrUpdateReview = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || '').trim();

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Please select a star rating between 1 and 5.',
      });
    }

    const existing = project.reviews.find(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (existing) {
      existing.rating = Math.round(rating);
      existing.comment = comment;
    } else {
      project.reviews.unshift({
        user: req.user._id,
        rating: Math.round(rating),
        comment,
      });

      if (project.creator.toString() !== req.user._id.toString()) {
        const io = req.app.get('io');
        await createNotification(
          {
            recipient: project.creator,
            sender: req.user._id,
            message: `${req.user.name} rated "${project.title}" ${Math.round(rating)}/5 stars.`,
            type: 'system',
            link: `/projects/${project._id}`,
          },
          io
        );
      }
    }

    await project.save();

    const populated = await Project.findById(project._id).populate(
      'reviews.user',
      'name college profileImage'
    );
    const obj = populated.toObject({ virtuals: true });

    res.status(existing ? 200 : 201).json({
      success: true,
      message: existing ? 'Your rating and feedback have been updated.' : 'Thank you for rating this project!',
      reviews: obj.reviews,
      averageRating: obj.averageRating,
      reviewCount: obj.reviewCount,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/projects/:id/reviews/:reviewId
const deleteReview = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const review = project.reviews.id(req.params.reviewId);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }

    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this review.',
      });
    }

    review.deleteOne();
    await project.save();

    const populated = await Project.findById(project._id).populate(
      'reviews.user',
      'name college profileImage'
    );
    const obj = populated.toObject({ virtuals: true });

    res.json({
      success: true,
      message: 'Review removed.',
      reviews: obj.reviews,
      averageRating: obj.averageRating,
      reviewCount: obj.reviewCount,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProjects,
  getRecommendedProjects,
  getMyProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  uploadProjectImage,
  updateProjectProgress,
  addMilestone,
  toggleMilestone,
  postAnnouncement,
  reportProject,
  addOrUpdateReview,
  deleteReview,
};
