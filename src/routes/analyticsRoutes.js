const express = require('express');
const { getAllClicks, getClickSummary } = require('../store/analyticsStore');

const router = express.Router();

// GET /analytics/clicks — Statistik klik FAQ
router.get('/clicks', (req, res) => {
  const clicks = getAllClicks();
  const summary = getClickSummary();

  res.json({
    totalClicks: clicks.length,
    summary,
    clicks,
  });
});

module.exports = router;
