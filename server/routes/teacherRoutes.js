const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');

router.get('/me/dashboard', teacherController.getTeacherDashboard);
router.get('/me/subjects', teacherController.getTeacherSubjects);

router.get('/', teacherController.getTeachers);
router.get('/:id', teacherController.getTeacherById);
router.post('/', teacherController.addTeacher);
router.put('/:id', teacherController.updateTeacher);
router.patch('/:id/status', teacherController.toggleTeacherStatus);
router.delete('/:id', teacherController.deleteTeacher);

module.exports = router;
