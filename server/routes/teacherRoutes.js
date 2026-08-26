const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.use(authMiddleware);

// Teacher self-service
router.get('/me/dashboard', requireRole('teacher', 'admin'), teacherController.getTeacherDashboard);
router.get('/me/subjects', requireRole('teacher', 'admin'), teacherController.getTeacherSubjects);

// General list — scoped per role inside controller
router.get('/', teacherController.getTeachers);
router.get('/:id', teacherController.getTeacherById);

// Admin-only CRUD
router.post('/', requireRole('admin'), teacherController.addTeacher);
router.put('/:id', requireRole('admin'), teacherController.updateTeacher);
router.patch('/:id/status', requireRole('admin'), teacherController.toggleTeacherStatus);
router.delete('/:id', requireRole('admin'), teacherController.deleteTeacher);

module.exports = router;
