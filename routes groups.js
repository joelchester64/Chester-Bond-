const express = require('express');
const router = express.Router();
const { getGroups } = require('../controllers/chatController');
const { verifyToken } = require('../controllers/authController');

router.get('/', verifyToken, getGroups);

module.exports = router;