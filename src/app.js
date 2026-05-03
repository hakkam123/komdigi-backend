const express = require('express');
const { config, validateEnv } = require('./config/env');

// ── Validasi environment sebelum server start ───────────────────────
validateEnv();

// ── Import routes ───────────────────────────────────────────────────
const webhookRoutes = require('./api/routes/webhookRoutes');
const testRoutes = require('./api/routes/testRoutes');
const analyticsRoutes = require('./api/routes/analyticsRoutes');
const embeddedSignupRoutes = require('./api/routes/embeddedSignupRoutes');
const authRoutes = require('./api/routes/authRoutes');

// ── Express app ─────────────────────────────────────────────────────
const app = express();

// ── Middleware ───────────────────────────────────────────────────────
app.use(express.json());
app.use(express.static('public'));

// Logging request sederhana
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
});

// ── Routes ──────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/webhook', webhookRoutes);
app.use('/test', testRoutes);
app.use('/analytics', analyticsRoutes);
app.use('/api', embeddedSignupRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'humas-backend',
    version: '1.0.0',
    graphVersion: config.GRAPH_VERSION,
  });
});

// ── 404 handler ─────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ── Error handler ───────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('❌ Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// ── Start server ────────────────────────────────────────────────────
app.listen(config.PORT, () => {
  console.log('\n══════════════════════════════════════════');
  console.log('  🚀 Humas Backend - WhatsApp FAQ Bot');
  console.log('══════════════════════════════════════════');
  console.log(`  Server     : http://localhost:${config.PORT}`);
  console.log(`  Webhook    : http://localhost:${config.PORT}/webhook`);
  console.log(`  Graph API  : ${config.GRAPH_VERSION}`);
  console.log(`  Phone ID   : ${config.PHONE_NUMBER_ID}`);
  console.log('══════════════════════════════════════════\n');
});

module.exports = app;
