const express = require('express');
const router = express.Router();
const { getFriends } = require('../controllers/chatController');
const { verifyToken } = require('../controllers/authController');

router.get('/', verifyToken, getFriends);

module.exports = router;