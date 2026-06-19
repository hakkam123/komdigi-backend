const logger = require('../../config/logger');
const { faqTree, answers: faqAnswers } = require('../../data/faqTree');

class FAQSeeder {
    async seed(prisma) {
        logger.info('Seeding FAQ from faqTree.js with nested structure...');

        // Clear existing data to avoid conflicts during development
        // WARNING: Only do this in development!
        await prisma.answer.deleteMany();
        await prisma.question.deleteMany();
        await prisma.category.deleteMany();

        // 1. Process Root categories
        const rootRows = faqTree.root.sections[0].rows;

        for (const rootRow of rootRows) {
            const categoryKey = rootRow.id.split(':')[1];
            
            const category = await prisma.category.upsert({
                where: { slug: categoryKey },
                update: {
                    name: rootRow.title,
                    description: rootRow.description
                },
                create: {
                    name: rootRow.title,
                    description: rootRow.description,
                    slug: categoryKey
                }
            });

            await this.processNode(prisma, category.id, categoryKey, null);
        }

        logger.info('FAQ seeding completed.');
    }

    /**
     * Recursive function to process nodes (categories or sub-questions)
     */
    async processNode(prisma, categoryId, nodeKey, parentAnswerId, visited = new Set()) {
        const node = faqTree[nodeKey];
        if (!node) return;

        // Prevent infinite loops by tracking visited nodes in this branch
        if (visited.has(nodeKey)) {
            logger.warn(`Cyclic reference detected for node "${nodeKey}", skipping recursion.`);
            return;
        }
        visited.add(nodeKey);

        const rows = node.sections[0].rows;

        for (const row of rows) {
            // Skip navigation nodes (root) or explicit back buttons to avoid infinite loops
            if (row.id === 'node:root') continue;

            const type = row.id.split(':')[0];
            const key = row.id.split(':')[1];

            // Skip if the node key is the same as the current node
            if (key === nodeKey) continue;

            if (type === 'answer') {
                const answerText = faqAnswers[key];
                
                await prisma.question.create({
                    data: {
                        categoryId: categoryId,
                        parentAnswerId: parentAnswerId,
                        text: row.title,
                        keyword: key,
                        answers: {
                            create: {
                                content: answerText || 'Jawaban belum tersedia.',
                                type: 'text'
                            }
                        }
                    }
                });
            } else if (type === 'node') {
                // If it's a node, it could be a sub-category or a set of sub-questions
                
                const question = await prisma.question.create({
                    data: {
                        categoryId: categoryId,
                        parentAnswerId: parentAnswerId,
                        text: row.title,
                        keyword: key,
                    }
                });

                const answer = await prisma.answer.create({
                    data: {
                        questionId: question.id,
                        content: row.description || 'Pilih opsi di bawah ini:',
                        type: 'text'
                    }
                });

                // Recursively process the child node with a CLONE of the visited set
                // (each branch has its own path, but we want to avoid cycles within a branch)
                await this.processNode(prisma, categoryId, key, answer.id, new Set(visited));
            }
        }
    }
}

module.exports = new FAQSeeder();

