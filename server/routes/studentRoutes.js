const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.use(authMiddleware);

// Student self-service (students + admin + teachers)
router.get('/me/dashboard', requireRole('student', 'admin'), studentController.getStudentDashboard);
router.get('/me/attendance', requireRole('student', 'admin'), studentController.getStudentAttendance);
router.post('/me/face-register', requireRole('student', 'admin'), studentController.registerStudentSelfFace);

// General list — scoped per role inside controller
router.get('/', studentController.getStudents);
router.get('/:id', studentController.getStudentById);

// Admin-only CRUD
router.post('/', requireRole('admin'), studentController.addStudent);
router.put('/:id', requireRole('admin'), studentController.updateStudent);
router.patch('/:id/status', requireRole('admin'), studentController.toggleStudentStatus);
router.delete('/:id', requireRole('admin'), studentController.deleteStudent);
router.post('/:id/face', requireRole('admin', 'student'), studentController.registerFacePhoto);

module.exports = router;
