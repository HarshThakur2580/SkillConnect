const express = require('express');
const { body } = require('express-validator');
const {
  createRequest,
  getReceivedRequests,
  getSentRequests,
  acceptRequest,
  rejectRequest,
  cancelRequest,
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [body('projectId').notEmpty().withMessage('Project ID is required.')],
  validateRequest,
  createRequest
);
router.get('/received', getReceivedRequests);
router.get('/sent', getSentRequests);
router.patch('/:id/accept', acceptRequest);
router.patch('/:id/reject', rejectRequest);
router.patch('/:id/cancel', cancelRequest);

module.exports = router;
