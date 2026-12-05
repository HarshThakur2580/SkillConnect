const User = require('../models/User');
const Project = require('../models/Project');
const Team = require('../models/Team');

// GET /api/stats/public
const getPublicStats = async (req, res, next) => {
  try {
    const [totalStudents, totalProjects, totalTeams, featuredProjects, skillAgg] =
      await Promise.all([
        User.countDocuments({ role: 'student', status: 'active' }),
        Project.countDocuments(),
        Team.countDocuments(),
        Project.find({ status: { $in: ['open', 'in_progress'] } })
          .populate('creator', 'name college profileImage')
          .sort({ createdAt: -1 })
          .limit(6),
        Project.aggregate([
          { $unwind: '$requiredSkills' },
          { $group: { _id: '$requiredSkills', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 12 },
        ]),
      ]);

    const colleges = await User.distinct('college', { role: 'student', status: 'active' });

    res.json({
      success: true,
      stats: {
        totalStudents,
        totalProjects,
        totalTeams,
        totalColleges: colleges.length,
      },
      featuredProjects: featuredProjects.map((p) => p.toObject({ virtuals: true })),
      popularSkills: skillAgg.map((s) => ({ name: s._id, count: s.count })),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPublicStats };
