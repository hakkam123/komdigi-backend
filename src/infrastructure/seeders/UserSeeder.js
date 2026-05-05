const { hashPassword } = require('../../utils/password');
const logger = require('../../config/logger');

class UserSeeder {
    /**
     * Seed default users for testing
     * @param {PrismaClient} prisma - Prisma client instance
     */
    static async seed(prisma) {
        try {
            logger.info('Starting User Seeder...');

            // Check if users already exist
            const existingUsers = await prisma.user.findMany();
            if (existingUsers.length > 0) {
                logger.warn('Users already exist, skipping seeding');
                return existingUsers;
            }

            // Hash passwords
            const password123 = await hashPassword('password123');
            const password456 = await hashPassword('password456');

            // Create test users
            const users = await prisma.user.createMany({
                data: [
                    {
                        email: 'user1@example.com',
                        password: password123,
                        nama: 'User Satu',
                        role: 'USER',
                    },
                    {
                        email: 'user2@example.com',
                        password: password456,
                        nama: 'User Dua',
                        role: 'USER',
                    },
                ],
                skipDuplicates: true,
            });

            logger.info(` Successfully seeded ${users.count} users`);

            // Display created users
            const createdUsers = await prisma.user.findMany();
            console.log('\n📋 Created Users:');
            createdUsers.forEach(user => {
                console.log(`   • Email: ${user.email}, Nama: ${user.nama}, Role: ${user.role}`);
            });
            console.log('\n Login Credentials for Testing:');
            console.log('   1. Email: user1@example.com, Password: password123');
            console.log('   2. Email: user2@example.com, Password: password456\n');

            return createdUsers;
        } catch (error) {
            logger.error(' Error seeding users:', error);
            throw error;
        }
    }

    /**
     * Clear all users (use with caution)
     * @param {PrismaClient} prisma - Prisma client instance
     */
    static async clear(prisma) {
        try {
            logger.warn('🗑️  Clearing all users...');
            const result = await prisma.user.deleteMany();
            logger.info(` Deleted ${result.count} users`);
            return result;
        } catch (error) {
            logger.error(' Error clearing users:', error);
            throw error;
        }
    }
}

module.exports = UserSeeder;
