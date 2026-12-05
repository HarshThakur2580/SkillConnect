const express = require('express');
const {
  getUsers,
  getRecommendations,
  getDashboardSummary,
  getUserById,
  updateProfile,
  uploadProfileImage,
} = require('../controllers/userController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getUsers);
router.get('/recommendations', protect, getRecommendations);
router.get('/dashboard', protect, getDashboardSummary);
router.put('/profile', protect, updateProfile);
router.post('/profile/image', protect, upload.single('image'), uploadProfileImage);
router.get('/:id', optionalAuth, getUserById);

module.exports = router;
