const express = require('express');
const router = express.Router();
const subjectController = require('../controllers/subjectController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.use(authMiddleware);

// Departments — admin write, all read
router.get('/departments', subjectController.getDepartments);
router.post('/departments', requireRole('admin'), subjectController.addDepartment);
router.put('/departments/:id', requireRole('admin'), subjectController.updateDepartment);
router.delete('/departments/:id', requireRole('admin'), subjectController.deleteDepartment);

// Subjects — scoped list, admin write
router.get('/subjects', subjectController.getSubjects);
router.post('/subjects', requireRole('admin'), subjectController.addSubject);
router.put('/subjects/:id', requireRole('admin'), subjectController.updateSubject);
router.delete('/subjects/:id', requireRole('admin'), subjectController.deleteSubject);

// Assignments — admin only
router.post('/assign-subject', requireRole('admin'), subjectController.assignSubjectToTeacher);
router.post('/assign-students', requireRole('admin'), subjectController.assignStudentsToSubject);

module.exports = router;
