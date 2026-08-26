const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.use(authMiddleware);

// Reports — admin + teacher (teacher sees only their own subjects' reports via controller scoping)
router.get('/attendance', requireRole('admin', 'teacher'), reportController.getAttendanceReports);
router.get('/export-csv', requireRole('admin', 'teacher'), reportController.exportAttendanceCSV);

module.exports = router;
