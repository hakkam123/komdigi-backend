const express = require('express');
const { testSendMenu, testSendText } = require('../controllers/TestController');

const router = express.Router();

// POST /test/send-menu — Testing kirim menu utama
router.post('/send-menu', testSendMenu);

// POST /test/send-text — Testing kirim pesan text
router.post('/send-text', testSendText);

module.exports = router;
