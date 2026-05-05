const CategoryController = require("../controllers/CategoryController");
const authMiddleware = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validateMiddleware");
const { updateCategorySchema, getCategoriesSchema, getCategoryByIdSchema, createCategorySchema } = require("../../application/validator/CategoryValidator");
const express = require("express");

const router =  express.Router();

/**
 * @swagger
 * /api/categories:
 *   get:
 *     summary: Dapatkan semua kategori
 *     tags:
 *       - Category
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Nomor halaman
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Jumlah item per halaman
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Pencarian berdasarkan nama kategori
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           default: createdAt
 *         description: Field untuk sorting
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Urutan sorting
 *     responses:
 *       200:
 *         description: Daftar kategori berhasil diambil
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Category'
 *       400:
 *         description: Parameter tidak valid
 */
router.get("/", validate(getCategoriesSchema), CategoryController.getAllCategories);

/**
 * @swagger
 * /api/categories/{id}:
 *   get:
 *     summary: Dapatkan kategori berdasarkan ID
 *     tags:
 *       - Category
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: UUID dari kategori
 *     responses:
 *       200:
 *         description: Data kategori berhasil diambil
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Category'
 *       400:
 *         description: ID tidak valid atau kategori tidak ditemukan
 */
router.get("/:id", validate(getCategoryByIdSchema), CategoryController.getCategoryById);

/**
 * @swagger
 * /api/categories:
 *   post:
 *     summary: Buat kategori baru
 *     tags:
 *       - Category
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nama
 *             properties:
 *               nama:
 *                 type: string
 *                 minLength: 3
 *                 description: Nama kategori
 *                 example: Teknologi
 *               deskripsi:
 *                 type: string
 *                 description: Deskripsi kategori
 *                 example: Kategori untuk topik teknologi
 *     responses:
 *       201:
 *         description: Kategori berhasil dibuat
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Category'
 *       400:
 *         description: Data tidak valid
 *       401:
 *         description: Tidak terautentikasi
 */
router.post("/", authMiddleware, validate(createCategorySchema), CategoryController.createCategory);

/**
 * @swagger
 * /api/categories/{id}:
 *   patch:
 *     summary: Perbarui kategori
 *     tags:
 *       - Category
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: UUID dari kategori
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nama:
 *                 type: string
 *                 minLength: 3
 *                 description: Nama kategori
 *                 example: Teknologi Terbaru
 *               deskripsi:
 *                 type: string
 *                 description: Deskripsi kategori
 *                 example: Kategori untuk topik teknologi terkini
 *     responses:
 *       200:
 *         description: Kategori berhasil diperbarui
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Category'
 *       400:
 *         description: Data tidak valid atau kategori tidak ditemukan
 *       401:
 *         description: Tidak terautentikasi
 */
router.patch("/:id", authMiddleware, validate(updateCategorySchema), CategoryController.updateCategory);

/**
 * @swagger
 * /api/categories/{id}:
 *   delete:
 *     summary: Hapus kategori
 *     tags:
 *       - Category
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: UUID dari kategori
 *     responses:
 *       200:
 *         description: Kategori berhasil dihapus
 *       400:
 *         description: ID tidak valid atau kategori tidak ditemukan
 *       401:
 *         description: Tidak terautentikasi
 */
router.delete("/:id", authMiddleware, validate(getCategoryByIdSchema), CategoryController.deleteCategory);

/**
 * @swagger
 * components:
 *   schemas:
 *     Category:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           example: 550e8400-e29b-41d4-a716-446655440000
 *         nama:
 *           type: string
 *           example: Teknologi
 *         deskripsi:
 *           type: string
 *           example: Kategori untuk topik teknologi
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: 2026-05-04T10:00:00Z
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           example: 2026-05-04T10:00:00Z
 *         deletedAt:
 *           type: string
 *           format: date-time
 *           example: null
 *           nullable: true
 */

module.exports = router;