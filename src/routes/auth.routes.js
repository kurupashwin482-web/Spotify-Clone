const express = require('express');
const authController = require('../controller/auth.controller');
const router = express.Router();

router.post('/signup', authController.registerUser);
router.post('/login', authController.loginUser);
router.post('/refresh', authController.refreshToken);
router.post('/logout', authController.logoutUser);

module.exports = router;