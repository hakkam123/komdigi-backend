const prisma = require('../database/prisma');

class UserRepository {
  async findByEmail(email) {
    return prisma.user.findFirst({
      where: { 
        email,
        deletedAt: null 
      }
    });
  }

  async findById(id) {
    return prisma.user.findFirst({
      where: { 
        id,
        deletedAt: null 
      }
    });
  }

  async create(data) {
    return prisma.user.create({
      data
    });
  }

  async update(id, data) {
    return prisma.user.update({
      where: { id },
      data
    });
  }
}

module.exports = new UserRepository();
