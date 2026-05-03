const { z } = require('zod');

const createCategorySchema = z.object({
  nama: z.string().min(3, 'Nama kategori minimal 3 karakter'),
  deskripsi: z.string().optional(),
});

const updateCategorySchema = z.object({
  nama: z.string().min(3, 'Nama kategori minimal 3 karakter').optional(),
  deskripsi: z.string().optional(),
});

const getCategoriesSchema = z.object({
  page: z.number().optional().default(1),
  limit: z.number().optional().default(10),
  search: z.string().optional().default(''),
  sortBy: z.string().optional().default('createdAt'),
  sortOrder: z.string().optional().default('desc'),
});

const getCategoryByIdSchema = z.object({
  id: z.string().uuid('ID harus berupa UUID'),
});

const deleteCategorySchema = z.object({
  id: z.string().uuid('ID harus berupa UUID'),
});

module.exports = {
  createCategorySchema,
  updateCategorySchema,
  getCategoriesSchema,
  getCategoryByIdSchema,
  deleteCategorySchema,
};
