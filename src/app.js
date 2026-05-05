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
const publicAuthRoutes = require('./api/routes/publicAuthRoutes');
const categoryRoutes = require('./api/routes/categoryRoutes');

// ── Import config & middleware ──────────────────────────────────────
const cors = require('./config/cors');
const logger = require('./config/logger');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const errorMiddleware = require('./api/middlewares/errorMiddleware');

// ── Express app ─────────────────────────────────────────────────────
const app = express();

// ── Middleware ───────────────────────────────────────────────────────
app.use(cors);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Logging request menggunakan Winston
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

// ── Swagger Documentation ───────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ── Routes ──────────────────────────────────────────────────────────
app.use('/api/admin/auth', authRoutes); // Admin Auth
app.use('/api/auth', publicAuthRoutes); // Public Authapp.use('/api/categories', categoryRoutes); // Categoriesapp.use('/webhook', webhookRoutes);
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

// ── Global Error handler ─────────────────────────────────────────────
app.use(errorMiddleware);

// ── Start server ────────────────────────────────────────────────────
app.listen(config.PORT, () => {
  logger.info(' Humas Backend - WhatsApp FAQ Bot started on port %d', config.PORT);
  logger.info('Webhook URL: http://localhost:%d/webhook', config.PORT);
  logger.info('Swagger Docs: http://localhost:%d/api-docs', config.PORT);
});

module.exports = app;
