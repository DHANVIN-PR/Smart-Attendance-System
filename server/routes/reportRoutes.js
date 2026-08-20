const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');

router.get('/attendance', reportController.getAttendanceReports);
router.get('/export-csv', reportController.exportAttendanceCSV);

module.exports = router;
