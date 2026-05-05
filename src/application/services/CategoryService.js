const logger = require("../../config/logger");
const CategoryRepository = require("../../infrastructure/repositories/CategoryRepository");
const AppError = require("../../utils/appError");

class CategoryService {
    async getAllCategories(page = 1, limit = 10, search = '', sortBy = 'createdAt', sortOrder = 'desc') {
        // Check if all parameters are valid
        if (page < 1) throw new AppError('Page harus lebih besar dari 0', 400);
        if (limit < 1) throw new AppError('Limit harus lebih besar dari 0', 400);
        const validSortFields = ['name', 'createdAt', 'updatedAt'];
        if (!validSortFields.includes(sortBy)) throw new AppError(`sortBy harus salah satu dari: ${validSortFields.join(', ')}`, 400);
        if (!['asc', 'desc'].includes(sortOrder)) throw new AppError('sortOrder harus "asc" atau "desc"', 400);


        // Check if not 404
        const categories = await CategoryRepository.getAll(page, limit, search, sortBy, sortOrder);
        if (!categories) {
            throw new AppError('Categories not found', 404);
        }
        
        return categories;
    }

    async getCategoryById(id) {
        const category = await CategoryRepository.findById(id);
        if (!category) {
            logger.error(`Category with id "${id}" not found`);
            throw new AppError('Category not found', 404);
        }
        return category;
    }

    async createCategory(data) {
        const existingCategory = await CategoryRepository.findCategory({ name: data.name });
        if (existingCategory) {
            logger.error(`Category with name "${data.name}" already exists`);
            throw new AppError('Category with this name already exists', 400);
        }
        return await CategoryRepository.create(data);
    }

    async updateCategory(id, data) {
        const category = await CategoryRepository.findById(id);
        if (!category) {
            logger.error(`Category with id "${id}" not found`);
            throw new AppError('Category not found', 404);
        }
        return await CategoryRepository.update(id, data);
    }

    async deleteCategory(id) {
        const category = await CategoryRepository.findById(id);
        if (!category) {
            logger.error(`Category with id "${id}" not found`);
            throw new AppError('Category not found', 404);
        }
        return await CategoryRepository.delete(id);
    }

    async softDeleteCategory(id) {
        const category = await CategoryRepository.findById(id);
        if (!category) {
            logger.error(`Category with id "${id}" not found`);
            throw new AppError('Category not found', 404);
        }
        return await CategoryRepository.softDelete(id);
    }

    async restoreCategory(id) {
        const category = await CategoryRepository.findById(id);
        if (!category) {
            logger.error(`Category with id "${id}" not found`);
            throw new AppError('Category not found', 404);
        }
        return await CategoryRepository.restore(id);
    }
}

module.exports = new CategoryService();