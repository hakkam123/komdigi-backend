const prisma = require('../database/prisma');

class AdminRepository {
  async findByEmail(email) {
    return prisma.admin.findFirst({
      where: { 
        email,
        deletedAt: null 
      }
    });
  }

  async findByUsername(username) {
    return prisma.admin.findFirst({
      where: { 
        username,
        deletedAt: null 
      }
    });
  }

  async findById(id) {
    return prisma.admin.findFirst({
      where: { 
        id,
        deletedAt: null 
      }
    });
  }

  async create(data) {
    return prisma.admin.create({
      data
    });
  }

  async update(id, data) {
    return prisma.admin.update({
      where: { id },
      data
    });
  }
}

module.exports = new AdminRepository();
