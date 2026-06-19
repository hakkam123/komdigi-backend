require('dotenv').config();

const UserSeeder = require('./UserSeeder');
const AdminSeeder = require('./AdminSeeder');
const FAQSeeder = require('./FAQSeeder');
const prisma = require('../database/prisma');
const logger = require('../../config/logger');

async function main() {
  try {
    logger.info('🚀 Running database seeders...\n');
    await AdminSeeder.seed(prisma);
    await UserSeeder.seed(prisma); 
    await FAQSeeder.seed(prisma);
    logger.info('\n✨ All seeders completed successfully!\n');
  } catch (error) {
    logger.error('Error running seeders:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();