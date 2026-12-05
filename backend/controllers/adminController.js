const User = require('../models/User');
const Project = require('../models/Project');
const Team = require('../models/Team');
const CollaborationRequest = require('../models/CollaborationRequest');

// GET /api/admin/stats
const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalStudents,
      activeStudents,
      suspendedStudents,
      totalProjects,
      openProjects,
      completedProjects,
      totalTeams,
      totalRequests,
      acceptedRequests,
      recentUsers,
      recentProjects,
      projectsWithReports,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'student', status: 'active' }),
      User.countDocuments({ role: 'student', status: 'suspended' }),
      Project.countDocuments(),
      Project.countDocuments({ status: 'open' }),
      Project.countDocuments({ status: 'completed' }),
      Team.countDocuments(),
      CollaborationRequest.countDocuments(),
      CollaborationRequest.countDocuments({ status: 'accepted' }),
      User.find({ role: 'student' }).select('name email college status createdAt').sort({ createdAt: -1 }).limit(6),
      Project.find().populate('creator', 'name college').select('title category status createdAt creator').sort({ createdAt: -1 }).limit(6),
      Project.find({ 'reports.0': { $exists: true } })
        .populate('creator', 'name email')
        .populate('reports.reporter', 'name email')
        .select('title category status creator reports'),
    ]);

    const openReportsCount = projectsWithReports.reduce(
      (sum, p) => sum + p.reports.filter((r) => r.status === 'open').length,
      0
    );

    res.json({
      success: true,
      stats: {
        totalStudents,
        activeStudents,
        suspendedStudents,
        totalProjects,
        openProjects,
        completedProjects,
        totalTeams,
        totalRequests,
        acceptedRequests,
        openReportsCount,
      },
      recentUsers,
      recentProjects,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const { search = '', status = '', page = 1, limit = 15 } = req.query;
    const filter = {};
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { college: regex }];
    }
    if (status && ['active', 'suspended'].includes(status)) {
      filter.status = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      users,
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

// PATCH /api/admin/users/:id/status
const updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be either "active" or "suspended".',
      });
    }

    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own account status.',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({
      success: true,
      message: `User account ${status === 'suspended' ? 'suspended' : 'activated'}.`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/projects
const getAllProjects = async (req, res, next) => {
  try {
    const { search = '', status = '', page = 1, limit = 15 } = req.query;
    const filter = {};
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { category: regex }];
    }
    if (status) {
      filter.status = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .populate('creator', 'name email college')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Project.countDocuments(filter),
    ]);

    res.json({
      success: true,
      projects,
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

// DELETE /api/admin/projects/:id
const deleteProjectAdmin = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    await Promise.all([
      Team.deleteOne({ project: project._id }),
      CollaborationRequest.deleteMany({ project: project._id }),
      project.deleteOne(),
    ]);

    res.json({ success: true, message: 'Project removed by administrator.' });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/reports
const getReports = async (req, res, next) => {
  try {
    const projects = await Project.find({ 'reports.0': { $exists: true } })
      .populate('creator', 'name email college')
      .populate('reports.reporter', 'name email college')
      .select('title category status creator reports');

    const reports = [];
    projects.forEach((p) => {
      p.reports.forEach((r) => {
        reports.push({
          _id: r._id,
          projectId: p._id,
          projectTitle: p.title,
          projectCategory: p.category,
          projectCreator: p.creator,
          reporter: r.reporter,
          reason: r.reason,
          status: r.status,
          createdAt: r.createdAt,
        });
      });
    });

    reports.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ success: true, reports });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/reports/:projectId/:reportId
const updateReportStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['open', 'resolved', 'dismissed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid report status.' });
    }

    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const report = project.reports.id(req.params.reportId);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    report.status = status;
    await project.save();

    res.json({ success: true, message: 'Report status updated.', report });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminStats,
  getAllUsers,
  updateUserStatus,
  getAllProjects,
  deleteProjectAdmin,
  getReports,
  updateReportStatus,
};
