const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');

// Student Portal Endpoints
router.get('/me/dashboard', studentController.getStudentDashboard);
router.get('/me/attendance', studentController.getStudentAttendance);
router.post('/me/face-register', studentController.registerStudentSelfFace);

// Admin & General Endpoints
router.get('/', studentController.getStudents);
router.get('/:id', studentController.getStudentById);
router.post('/', studentController.addStudent);
router.put('/:id', studentController.updateStudent);
router.patch('/:id/status', studentController.toggleStudentStatus);
router.delete('/:id', studentController.deleteStudent);
router.post('/:id/face', studentController.registerFacePhoto);

module.exports = router;
