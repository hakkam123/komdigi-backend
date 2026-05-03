const express = require('express');
const authController = require('../controllers/AuthController');
const authMiddleware = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validateMiddleware');
const { registerSchema, loginSchema } = require('../../application/validator/AuthValidator');

const router = express.Router();

/**
 * @swagger
 * /api/admin/auth/register:
 *   post:
 *     summary: Registrasi Admin baru
 *     tags: [Public, Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - username
 *               - password
 *               - nama
 *             properties:
 *               email:
 *                 type: string
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *               nama:
 *                 type: string
 *     responses:
 *       201:
 *         description: Registrasi berhasil
 *       400:
 *         description: Email atau Username sudah terdaftar
 */
router.post('/register', validate(registerSchema), authController.register);

/**
 * @swagger
 * /api/admin/auth/login:
 *   post:
 *     summary: Login Admin
 *     tags: [Public, Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login berhasil, cookie token dikirim
 *       401:
 *         description: Username atau password salah
 */
router.post('/login', validate(loginSchema), authController.login);

/**
 * @swagger
 * /api/admin/auth/logout:
 *   post:
 *     summary: Logout Admin (Hapus Cookie)
 *     tags: [Admin, Auth]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Logout berhasil
 */
router.post('/logout', authMiddleware, authController.logout);

/**
 * @swagger
 * /api/admin/auth/profile:
 *   get:
 *     summary: Dapatkan profile Admin yang sedang login
 *     tags: [Admin]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Data profile admin
 *       401:
 *         description: Unauthorized
 */
router.get('/profile', authMiddleware, authController.profile);

module.exports = router;
