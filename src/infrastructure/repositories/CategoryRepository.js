const prisma = require("../database/prisma");

class CategoryRepository {
    async getAll(page, limit, search, sortBy, sortOrder) {
        return await prisma.category.findMany({
            where: {
                name: {
                    contains: search,
                },
            },
            orderBy: {
                [sortBy]: sortOrder,
            },
            skip: (page - 1) * limit,
            take: limit,
        });
    }

    async findById(id) {
        return await prisma.category.findUnique({
            where: { id },
        });
    }

    async create(data) {
        return await prisma.category.create({
            data,
        });
    }

    async update(id, data) {
        return await prisma.category.update({
            where: { id },
            data,
        });
    }

    async delete(id) {
        return await prisma.category.delete({
            where: { id },
        });
    }

    async findCategory(data) {
        return await prisma.category.findUnique({
            where: data,
        });
    }

    async softDelete(id) {
        return await prisma.category.update({
            where: { id },
            data: { isDeleted: true },
        });
    }

    async restore(id) {
        return await prisma.category.update({
            where: { id },
            data: { isDeleted: false },
        });
    }
}

module.exports = new CategoryRepository();  