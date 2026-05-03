const express = require('express');
const publicAuthController = require('../controllers/PublicAuthController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Registrasi User Publik
 *     tags: [Public, Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - nama
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               nama:
 *                 type: string
 *     responses:
 *       201:
 *         description: Registrasi berhasil
 */
router.post('/register', publicAuthController.register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login User Publik
 *     tags: [Public, Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login berhasil
 */
router.post('/login', publicAuthController.login);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Logout User Publik
 *     tags: [Public, Auth]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Logout berhasil
 */
router.post('/logout', authMiddleware, publicAuthController.logout);

/**
 * @swagger
 * /api/auth/profile:
 *   get:
 *     summary: Profile User Publik
 *     tags: [Public]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Data profile user
 */
router.get('/profile', authMiddleware, publicAuthController.profile);

module.exports = router;
