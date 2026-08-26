const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.use(authMiddleware);

// Stats & sessions — admin + teacher
router.get('/stats', requireRole('admin', 'teacher'), attendanceController.getStats);
router.get('/recent-sessions', requireRole('admin', 'teacher'), attendanceController.getRecentSessions);

// Live session management — teacher + admin
router.post('/session/start', requireRole('teacher', 'admin'), attendanceController.startLiveSession);
router.post('/session/scan-face', requireRole('teacher', 'admin'), attendanceController.scanLiveFace);
router.post('/session/stop', requireRole('teacher', 'admin'), attendanceController.stopLiveSession);

// Manual override — teacher + admin
router.put('/log/:id', requireRole('teacher', 'admin'), attendanceController.updateAttendanceLog);

// Real-Time SSE stream — all authenticated users
router.get('/stream', attendanceController.getAttendanceStream);

module.exports = router;
