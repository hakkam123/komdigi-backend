const express = require('express');
const router = express.Router();
const embeddedSignupController = require('../controllers/embeddedSignupController');

// Config Route
router.get('/config/embedded-signup', embeddedSignupController.getConfig);

// Webhook / OAuth Routes
router.post('/whatsapp/exchange-code', embeddedSignupController.exchangeCode);
router.post('/whatsapp/signup-session', embeddedSignupController.signupSession);

// Info Route
router.get('/whatsapp/phone-number/:phoneNumberId', embeddedSignupController.checkPhoneNumber);
router.get('/whatsapp/verify-coexistence', embeddedSignupController.verifyCoexistence);
router.get('/whatsapp/debug-token', embeddedSignupController.debugToken);
router.get('/whatsapp/debug-last-signup', embeddedSignupController.debugLastSignup);

module.exports = router;
