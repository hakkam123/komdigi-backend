const prisma = require("../database/prisma");

class FAQRepository {
    async getCategories() {
        return await prisma.category.findMany({
            where: { deletedAt: null },
            orderBy: { name: 'asc' }
        });
    }

    async getQuestionsByCategory(categoryId) {
        return await prisma.question.findMany({
            where: { 
                categoryId,
                parentAnswerId: null, // Only top-level questions
                deletedAt: null 
            },
            orderBy: { createdAt: 'asc' }
        });
    }

    async getQuestionWithAnswers(questionId) {
        return await prisma.question.findUnique({
            where: { id: questionId },
            include: {
                answers: {
                    include: {
                        subQuestions: true
                    }
                }
            }
        });
    }

    async getAnswerWithSubQuestions(answerId) {
        return await prisma.answer.findUnique({
            where: { id: answerId },
            include: {
                subQuestions: true
            }
        });
    }

    async getCategoryBySlug(slug) {
        return await prisma.category.findUnique({
            where: { slug }
        });
    }
}

module.exports = new FAQRepository();
