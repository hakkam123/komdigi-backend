const CategoryService = require("../../application/services/CategoryService");


class CategoryController {
    async getAllCategories(req, res, next) {
        try {
            const { page, limit, search, sortBy, sortOrder } = req.query;
            const categories = await CategoryService.getAllCategories(page, limit, search, sortBy, sortOrder);
            res.status(200).json({
                status: 'success',
                data: categories,
            });
        } catch (error) {
            next(error);
        }
    }

    async getCategoryById(req, res, next) {
        try {
            const category = await CategoryService.getCategoryById(req.params.id);
            res.status(200).json({
                status: 'success',
                data: category,
            });
        } catch (error) {
            next(error);
        }
    }

    async createCategory(req, res, next) {
        try {
            const category = await CategoryService.createCategory(req.body);
            res.status(201).json({
                status: 'success',
                data: category,
            });
        } catch (error) {
            next(error);
        }
    }

    async updateCategory(req, res, next) {
        try {
            const category = await CategoryService.updateCategory(req.params.id, req.body);
            res.status(200).json({
                status: 'success',
                data: category,
            });
        } catch (error) {
            next(error);
        }
    }

    async deleteCategory(req, res, next) {
        try {
            await CategoryService.deleteCategory(req.params.id);
            res.status(204).json({
                status: 'success',
                data: null,
            });
        } catch (error) {
            next(error);
        }
    }

    async softDeleteCategory(req, res, next) {
        try {
            await CategoryService.softDeleteCategory(req.params.id);
            res.status(200).json({
                status: 'success',
                message: 'Category soft deleted successfully',
            });
        } catch (error) {
            next(error);
        }
    }

    async restoreCategory(req, res, next) {
        try {
            await CategoryService.restoreCategory(req.params.id);
            res.status(200).json({
                status: 'success',
                message: 'Category restored successfully',
            });
        } catch (error) {
            next(error);
        }
    }
}
module.exports = new CategoryController();