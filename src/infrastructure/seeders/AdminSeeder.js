const { hashPassword } = require('../../utils/password');
const logger = require('../../config/logger');

class AdminSeeder {
    /**
     * Seed default admins for testing
     * @param {PrismaClient} prisma - Prisma client instance
     */
    static async seed(prisma) {
        try {
            logger.info('🌱 Starting Admin Seeder...');

            // Check if admins already exist
            const existingAdmins = await prisma.admin.findMany();
            if (existingAdmins.length > 0) {
                logger.warn('⚠️  Admins already exist, skipping seeding');
                return existingAdmins;
            }

            // Hash password
            const passwordHash = await hashPassword('admin123');

            // Create admin
            const admin = await prisma.admin.create({
                data: {
                    email: 'admin@komdigi.go.id',
                    username: 'admin',
                    password: passwordHash,
                    nama: 'Administrator Utama',
                    role: 'ADMIN',
                },
            });

            logger.info(` Successfully seeded admin: ${admin.email}`);

            return admin;
        } catch (error) {
            logger.error(' Error seeding admins:', error);
            throw error;
        }
    }

    /**
     * Clear all admins
     * @param {PrismaClient} prisma - Prisma client instance
     */
    static async clear(prisma) {
        try {
            logger.warn('🗑️  Clearing all admins...');
            const result = await prisma.admin.deleteMany();
            logger.info(` Deleted ${result.count} admins`);
            return result;
        } catch (error) {
            logger.error(' Error clearing admins:', error);
            throw error;
        }
    }
}

module.exports = AdminSeeder;
