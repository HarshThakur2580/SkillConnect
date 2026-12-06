const express = require('express');
const { getFeedback, submitFeedback, deleteFeedback } = require('../controllers/feedbackController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getFeedback);
router.post('/', protect, submitFeedback);
router.delete('/:id', protect, deleteFeedback);

module.exports = router;
