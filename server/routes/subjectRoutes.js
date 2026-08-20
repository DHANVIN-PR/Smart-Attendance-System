const express = require('express');
const router = express.Router();
const subjectController = require('../controllers/subjectController');

// Department endpoints
router.get('/departments', subjectController.getDepartments);
router.post('/departments', subjectController.addDepartment);
router.put('/departments/:id', subjectController.updateDepartment);
router.delete('/departments/:id', subjectController.deleteDepartment);

// Subject endpoints
router.get('/subjects', subjectController.getSubjects);
router.post('/subjects', subjectController.addSubject);
router.put('/subjects/:id', subjectController.updateSubject);
router.delete('/subjects/:id', subjectController.deleteSubject);

// Assign subject
router.post('/assign-subject', subjectController.assignSubjectToTeacher);

module.exports = router;
