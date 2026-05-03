const express = require('express');
const { verifyWebhook, receiveWebhook } = require('../controllers/WebhookController');

const router = express.Router();

// GET  /webhook — Verifikasi dari Meta
router.get('/', verifyWebhook);

// POST /webhook — Terima event dari WhatsApp
router.post('/', receiveWebhook);

module.exports = router;
