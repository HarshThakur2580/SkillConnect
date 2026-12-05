const CollaborationRequest = require('../models/CollaborationRequest');
const Project = require('../models/Project');
const Team = require('../models/Team');
const User = require('../models/User');
const { createNotification } = require('../services/notificationService');

// POST /api/requests
const createRequest = async (req, res, next) => {
  try {
    const { projectId, receiverId, roleRequested = 'Contributor', message = '', type = 'join_project' } = req.body;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    let targetReceiverId = receiverId;
    if (type === 'join_project') {
      targetReceiverId = project.creator.toString();
    } else if (type === 'invite_student') {
      if (project.creator.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Only the project creator can invite students to this project.',
        });
      }
      if (!targetReceiverId) {
        return res.status(400).json({ success: false, message: 'Target student is required.' });
      }
      const receiverExists = await User.findById(targetReceiverId);
      if (!receiverExists) {
        return res.status(404).json({ success: false, message: 'Target student not found.' });
      }
    }

    // Prevent self-request
    if (targetReceiverId.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot send a collaboration request to yourself.',
      });
    }

    // Prevent requesting if the student is already a team member
    const candidateUserId = type === 'join_project' ? req.user._id.toString() : targetReceiverId.toString();
    const alreadyMember = project.members.some((m) => m.user.toString() === candidateUserId);
    if (alreadyMember) {
      return res.status(400).json({
        success: false,
        message: 'This student is already a member of the project.',
      });
    }

    if (project.members.length >= project.teamSize) {
      return res.status(400).json({
        success: false,
        message: 'This project team is already full.',
      });
    }

    // Prevent duplicate pending requests
    const existingPending = await CollaborationRequest.findOne({
      sender: req.user._id,
      receiver: targetReceiverId,
      project: project._id,
      status: 'pending',
    });

    if (existingPending) {
      return res.status(409).json({
        success: false,
        message: 'A pending collaboration request already exists for this project.',
      });
    }

    const request = await CollaborationRequest.create({
      sender: req.user._id,
      receiver: targetReceiverId,
      project: project._id,
      type,
      roleRequested: roleRequested.trim() || 'Contributor',
      message: message.trim(),
    });

    const io = req.app.get('io');
    const notifMessage =
      type === 'invite_student'
        ? `${req.user.name} invited you to join "${project.title}" as ${request.roleRequested}.`
        : `${req.user.name} requested to join "${project.title}" as ${request.roleRequested}.`;

    await createNotification(
      {
        recipient: targetReceiverId,
        sender: req.user._id,
        message: notifMessage,
        type: type === 'invite_student' ? 'team_invite' : 'request_received',
        link: '/requests',
      },
      io
    );

    const populated = await CollaborationRequest.findById(request._id)
      .populate('sender', 'name college profileImage skills')
      .populate('receiver', 'name college profileImage skills')
      .populate('project', 'title category status requiredSkills');

    res.status(201).json({
      success: true,
      message: type === 'invite_student' ? 'Collaboration invitation sent.' : 'Join request sent.',
      request: populated,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/requests/received
const getReceivedRequests = async (req, res, next) => {
  try {
    const filter = { receiver: req.user._id };
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const requests = await CollaborationRequest.find(filter)
      .populate('sender', 'name email college course branch year profileImage skills')
      .populate('receiver', 'name college profileImage')
      .populate('project', 'title category status teamSize members requiredSkills')
      .sort({ createdAt: -1 });

    res.json({ success: true, requests });
  } catch (error) {
    next(error);
  }
};

// GET /api/requests/sent
const getSentRequests = async (req, res, next) => {
  try {
    const filter = { sender: req.user._id };
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const requests = await CollaborationRequest.find(filter)
      .populate('sender', 'name college profileImage')
      .populate('receiver', 'name email college course branch year profileImage skills')
      .populate('project', 'title category status teamSize members requiredSkills')
      .sort({ createdAt: -1 });

    res.json({ success: true, requests });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/requests/:id/accept
const acceptRequest = async (req, res, next) => {
  try {
    const request = await CollaborationRequest.findById(req.params.id).populate('project');
    if (!request) {
      return res.status(404).json({ success: false, message: 'Collaboration request not found.' });
    }

    if (request.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the recipient can accept this request.',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `This request has already been ${request.status}.`,
      });
    }

    const project = await Project.findById(request.project._id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Associated project no longer exists.' });
    }

    if (project.members.length >= project.teamSize) {
      return res.status(400).json({
        success: false,
        message: 'Cannot accept: the project team has reached maximum capacity.',
      });
    }

    // Determine who joins the project
    const newMemberId =
      request.type === 'join_project' ? request.sender : request.receiver;

    const alreadyMember = project.members.some(
      (m) => m.user.toString() === newMemberId.toString()
    );

    if (!alreadyMember) {
      project.members.push({
        user: newMemberId,
        role: request.roleRequested || 'Contributor',
      });
      if (project.status === 'open' && project.members.length >= project.teamSize) {
        project.status = 'in_progress';
      }
      project.activities.unshift({
        user: newMemberId,
        action: `Joined the project as ${request.roleRequested || 'Contributor'}`,
      });
      await project.save();
    }

    // Ensure a Team exists and add member
    let team = await Team.findOne({ project: project._id });
    if (!team) {
      team = await Team.create({
        project: project._id,
        name: `${project.title} Team`,
        leader: project.creator,
        members: [project.creator, newMemberId].filter(
          (v, i, a) => a.findIndex((x) => x.toString() === v.toString()) === i
        ),
        memberRoles: [
          {
            user: project.creator,
            role: 'Team Leader',
            responsibilities: 'Project lead and coordination',
          },
          ...(project.creator.toString() !== newMemberId.toString()
            ? [
                {
                  user: newMemberId,
                  role: request.roleRequested || 'Contributor',
                  responsibilities: 'Core implementation and collaboration',
                },
              ]
            : []),
        ],
        progress: project.progress,
      });
    } else {
      const inTeam = team.members.some((m) => m.toString() === newMemberId.toString());
      if (!inTeam) {
        team.members.push(newMemberId);
        team.memberRoles.push({
          user: newMemberId,
          role: request.roleRequested || 'Contributor',
          responsibilities: 'Core implementation and collaboration',
        });
        await team.save();
      }
    }

    request.status = 'accepted';
    await request.save();

    const io = req.app.get('io');
    await createNotification(
      {
        recipient: request.sender,
        sender: req.user._id,
        message: `${req.user.name} accepted your collaboration request for "${project.title}".`,
        type: 'request_accepted',
        link: `/teams/${team._id}`,
      },
      io
    );

    res.json({
      success: true,
      message: 'Collaboration request accepted and team updated.',
      request,
      teamId: team._id,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/requests/:id/reject
const rejectRequest = async (req, res, next) => {
  try {
    const request = await CollaborationRequest.findById(req.params.id).populate('project', 'title');
    if (!request) {
      return res.status(404).json({ success: false, message: 'Collaboration request not found.' });
    }

    if (request.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the recipient can reject this request.',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `This request has already been ${request.status}.`,
      });
    }

    request.status = 'rejected';
    await request.save();

    const io = req.app.get('io');
    await createNotification(
      {
        recipient: request.sender,
        sender: req.user._id,
        message: `${req.user.name} declined your collaboration request for "${request.project?.title || 'a project'}".`,
        type: 'request_rejected',
        link: '/requests',
      },
      io
    );

    res.json({
      success: true,
      message: 'Collaboration request rejected.',
      request,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/requests/:id/cancel
const cancelRequest = async (req, res, next) => {
  try {
    const request = await CollaborationRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Collaboration request not found.' });
    }

    if (request.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the sender can cancel this request.',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Only pending requests can be cancelled (current status: ${request.status}).`,
      });
    }

    request.status = 'cancelled';
    await request.save();

    res.json({
      success: true,
      message: 'Collaboration request cancelled.',
      request,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getReceivedRequests,
  getSentRequests,
  acceptRequest,
  rejectRequest,
  cancelRequest,
};
