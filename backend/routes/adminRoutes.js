const express = require('express');
const {
  getAdminStats,
  getAllUsers,
  updateUserStatus,
  getAllProjects,
  deleteProjectAdmin,
  getReports,
  updateReportStatus,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/status', updateUserStatus);
router.get('/projects', getAllProjects);
router.delete('/projects/:id', deleteProjectAdmin);
router.get('/reports', getReports);
router.patch('/reports/:projectId/:reportId', updateReportStatus);

module.exports = router;
