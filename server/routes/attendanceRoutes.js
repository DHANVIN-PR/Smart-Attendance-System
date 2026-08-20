const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');

router.get('/stats', attendanceController.getStats);
router.get('/recent-sessions', attendanceController.getRecentSessions);

// Live Attendance Sessions
router.post('/session/start', attendanceController.startLiveSession);
router.post('/session/scan-face', attendanceController.scanLiveFace);
router.post('/session/stop', attendanceController.stopLiveSession);

// Attendance Log Manual Override
router.put('/log/:id', attendanceController.updateAttendanceLog);

// Real-Time SSE Stream for Near-Real-Time Student Portal Updates
router.get('/stream', attendanceController.getAttendanceStream);

module.exports = router;
