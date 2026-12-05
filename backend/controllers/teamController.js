const Team = require('../models/Team');
const Project = require('../models/Project');
const { createNotification } = require('../services/notificationService');

// GET /api/teams
const getMyTeams = async (req, res, next) => {
  try {
    const teams = await Team.find({ members: req.user._id })
      .populate('project', 'title category status requiredSkills teamSize deadline projectImage progress')
      .populate('leader', 'name email college profileImage')
      .populate('members', 'name email college branch year profileImage skills')
      .populate('memberRoles.user', 'name email college profileImage skills')
      .sort({ updatedAt: -1 });

    res.json({ success: true, teams });
  } catch (error) {
    next(error);
  }
};

// POST /api/teams
const createTeam = async (req, res, next) => {
  try {
    const { projectId, name, members = [], memberRoles = [] } = req.body;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    if (project.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the project creator can create a team for this project.',
      });
    }

    const existing = await Team.findOne({ project: project._id });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A team already exists for this project.',
        team: existing,
      });
    }

    const uniqueMembers = [
      ...new Set([req.user._id.toString(), ...members.map((m) => m.toString())]),
    ];

    const team = await Team.create({
      project: project._id,
      name: name?.trim() || `${project.title} Team`,
      leader: req.user._id,
      members: uniqueMembers,
      memberRoles:
        memberRoles.length > 0
          ? memberRoles
          : uniqueMembers.map((id) => ({
              user: id,
              role: id === req.user._id.toString() ? 'Team Leader' : 'Contributor',
              responsibilities: '',
            })),
      progress: project.progress || 0,
    });

    const populated = await Team.findById(team._id)
      .populate('project', 'title category status teamSize')
      .populate('leader', 'name profileImage')
      .populate('members', 'name college profileImage skills')
      .populate('memberRoles.user', 'name college profileImage');

    res.status(201).json({
      success: true,
      message: 'Team created successfully.',
      team: populated,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/teams/:id
const getTeamById = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('project', 'title description category status requiredSkills requiredRoles teamSize deadline progress milestones activities projectImage')
      .populate('leader', 'name email college branch year profileImage skills')
      .populate('members', 'name email college branch year profileImage skills socialLinks')
      .populate('memberRoles.user', 'name email college profileImage skills')
      .populate('messages.sender', 'name profileImage');

    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    const isMember = team.members.some(
      (m) => m._id.toString() === req.user._id.toString()
    );
    if (!isMember && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You must be a member of this team to view its workspace.',
      });
    }

    res.json({ success: true, team });
  } catch (error) {
    next(error);
  }
};

// PUT /api/teams/:id
const updateTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    const isLeader = team.leader.toString() === req.user._id.toString();
    if (!isLeader && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only the team leader can update team settings and roles.',
      });
    }

    const { name, leader, memberRoles, progress, status } = req.body;

    if (name !== undefined) team.name = String(name).trim();
    if (leader !== undefined) {
      const isMember = team.members.some((m) => m.toString() === leader.toString());
      if (!isMember) {
        return res.status(400).json({
          success: false,
          message: 'New team leader must already be a member of the team.',
        });
      }
      team.leader = leader;
    }
    if (Array.isArray(memberRoles)) {
      team.memberRoles = memberRoles;
    }
    if (progress !== undefined) {
      team.progress = Math.min(100, Math.max(0, Number(progress) || 0));
      await Project.findByIdAndUpdate(team.project, { progress: team.progress });
    }
    if (status && ['active', 'completed', 'archived'].includes(status)) {
      team.status = status;
    }

    await team.save();

    // Notify other team members of update
    const io = req.app.get('io');
    const others = team.members
      .map((m) => m.toString())
      .filter((id) => id !== req.user._id.toString());

    await Promise.all(
      others.map((recipientId) =>
        createNotification(
          {
            recipient: recipientId,
            sender: req.user._id,
            message: `${req.user.name} updated team "${team.name}".`,
            type: 'team_update',
            link: `/teams/${team._id}`,
          },
          io
        )
      )
    );

    const populated = await Team.findById(team._id)
      .populate('project', 'title category status requiredSkills teamSize progress milestones')
      .populate('leader', 'name email college profileImage')
      .populate('members', 'name email college branch year profileImage skills')
      .populate('memberRoles.user', 'name email college profileImage skills')
      .populate('messages.sender', 'name profileImage');

    res.json({
      success: true,
      message: 'Team updated successfully.',
      team: populated,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/teams/:id/members
const addTeamMember = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    if (team.leader.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only the team leader can add members.' });
    }

    const { userId, role = 'Contributor', responsibilities = '' } = req.body;
    const project = await Project.findById(team.project);

    if (project && team.members.length >= project.teamSize) {
      return res.status(400).json({ success: false, message: 'Team has reached maximum project size.' });
    }

    if (team.members.some((m) => m.toString() === userId.toString())) {
      return res.status(409).json({ success: false, message: 'User is already a team member.' });
    }

    team.members.push(userId);
    team.memberRoles.push({ user: userId, role, responsibilities });
    await team.save();

    if (project && !project.members.some((m) => m.user.toString() === userId.toString())) {
      project.members.push({ user: userId, role });
      await project.save();
    }

    const io = req.app.get('io');
    await createNotification(
      {
        recipient: userId,
        sender: req.user._id,
        message: `You were added to team "${team.name}" as ${role}.`,
        type: 'team_update',
        link: `/teams/${team._id}`,
      },
      io
    );

    const populated = await Team.findById(team._id)
      .populate('leader', 'name profileImage')
      .populate('members', 'name email college branch year profileImage skills')
      .populate('memberRoles.user', 'name email college profileImage skills');

    res.json({ success: true, message: 'Member added to team.', team: populated });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/teams/:id/members/:userId
const removeTeamMember = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    const targetId = req.params.userId;
    const isLeader = team.leader.toString() === req.user._id.toString();
    const isSelf = targetId === req.user._id.toString();

    if (!isLeader && !isSelf && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only the team leader or the member themselves can remove a member.',
      });
    }

    if (targetId === team.leader.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Assign a new team leader before removing the current leader.',
      });
    }

    team.members = team.members.filter((m) => m.toString() !== targetId);
    team.memberRoles = team.memberRoles.filter((mr) => mr.user.toString() !== targetId);
    await team.save();

    await Project.findByIdAndUpdate(team.project, {
      $pull: { members: { user: targetId } },
    });

    res.json({ success: true, message: 'Member removed from team.', team });
  } catch (error) {
    next(error);
  }
};

// POST /api/teams/:id/messages
const postTeamMessage = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    const isMember = team.members.some((m) => m.toString() === req.user._id.toString());
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Only team members can send messages.' });
    }

    const content = String(req.body.content || '').trim();
    if (!content) {
      return res.status(400).json({ success: false, message: 'Message cannot be empty.' });
    }

    team.messages.push({
      sender: req.user._id,
      content,
    });
    if (team.messages.length > 200) {
      team.messages = team.messages.slice(-200);
    }
    await team.save();

    const populated = await Team.findById(team._id).populate(
      'messages.sender',
      'name profileImage'
    );
    const savedMsg = populated.messages[populated.messages.length - 1];

    const io = req.app.get('io');
    if (io) {
      io.to(`team:${team._id.toString()}`).emit('team:message', {
        teamId: team._id.toString(),
        message: savedMsg,
      });
    }

    res.status(201).json({ success: true, message: savedMsg });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/teams/:id
const deleteTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    if (team.leader.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only the team leader or an administrator can delete this team.',
      });
    }

    await team.deleteOne();
    res.json({ success: true, message: 'Team deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyTeams,
  createTeam,
  getTeamById,
  updateTeam,
  addTeamMember,
  removeTeamMember,
  postTeamMessage,
  deleteTeam,
};
