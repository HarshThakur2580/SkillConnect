const express = require('express');
const { body } = require('express-validator');
const {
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
} = require('../controllers/projectController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getProjects);
router.get('/recommended', protect, getRecommendedProjects);
router.get('/my', protect, getMyProjects);
router.get('/:id', optionalAuth, getProjectById);

router.post(
  '/',
  protect,
  [
    body('title').trim().isLength({ min: 3 }).withMessage('Project title must be at least 3 characters.'),
    body('description')
      .trim()
      .isLength({ min: 15 })
      .withMessage('Project description must be at least 15 characters.'),
    body('requiredSkills').notEmpty().withMessage('At least one required skill is needed.'),
    body('teamSize')
      .optional()
      .isInt({ min: 2, max: 20 })
      .withMessage('Team size must be between 2 and 20.'),
  ],
  validateRequest,
  createProject
);

router.put('/:id', protect, updateProject);
router.delete('/:id', protect, deleteProject);
router.post('/:id/image', protect, upload.single('image'), uploadProjectImage);
router.put('/:id/progress', protect, updateProjectProgress);
router.post('/:id/milestones', protect, addMilestone);
router.patch('/:id/milestones/:milestoneId', protect, toggleMilestone);
router.post('/:id/announcements', protect, postAnnouncement);
router.post('/:id/report', protect, reportProject);
router.post('/:id/reviews', protect, addOrUpdateReview);
router.delete('/:id/reviews/:reviewId', protect, deleteReview);

module.exports = router;
