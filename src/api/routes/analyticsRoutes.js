const express = require('express');
const analyticsController = require('../controllers/AnalyticsController');

const router = express.Router();

// GET /analytics/summary — Statistik dashboard
router.get('/summary', analyticsController.getSummary);

module.exports = router;
