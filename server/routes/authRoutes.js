const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/login', authController.login);
router.get('/me', authMiddleware, authController.getMe);
router.post('/set-role', authMiddleware, authController.setUserRole);
router.post('/register', authMiddleware, authController.registerUser);

module.exports = router;
