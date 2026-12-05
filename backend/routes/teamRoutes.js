const express = require('express');
const {
  getMyTeams,
  createTeam,
  getTeamById,
  updateTeam,
  addTeamMember,
  removeTeamMember,
  postTeamMessage,
  deleteTeam,
} = require('../controllers/teamController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getMyTeams);
router.post('/', createTeam);
router.get('/:id', getTeamById);
router.put('/:id', updateTeam);
router.delete('/:id', deleteTeam);
router.post('/:id/members', addTeamMember);
router.delete('/:id/members/:userId', removeTeamMember);
router.post('/:id/messages', postTeamMessage);

module.exports = router;
