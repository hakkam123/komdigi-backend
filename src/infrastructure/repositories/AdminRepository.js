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

  async softDelete(id) {
    return prisma.admin.update({
      where: { id },
      data: {
        deletedAt: new Date()
      }
    });
  }

  async HardDelete(id) {
    return prisma.admin.delete({
      where: { id }
    });
  }

  async restore(id) {
    return await prisma.admin.update({
      where: { id },
      data: { deletedAt: null },
    });
  }
  async listAdmins({ page = 1, limit = 10, search = '', sortBy = 'createdAt', sortOrder = 'desc' }) {
    const skip = (page - 1) * limit;

    const where = {
      deletedAt: null
    };

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { username: { contains: search, mode: 'insensitive' } },
        { nama: { contains: search, mode: 'insensitive' } }
      ];
    }

    const orderBy = {};
    orderBy[sortBy] = sortOrder;

    const [admins, total] = await Promise.all([
      prisma.admin.findMany({
        where,
        take: limit,
        skip,
        orderBy,
        select: {
          id: true,
          email: true,
          username: true,
          nama: true,
          createdAt: true,
          updatedAt: true
        }
      }),
      prisma.admin.count({ where })
    ]);

    return {
      admins,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async findByUsernameOrEmail(identifier) {
    return prisma.admin.findFirst({
      where: {
        OR: [
          { email: identifier },
          { username: identifier }
        ],
        deletedAt: null
      }
    });
  }
}

module.exports = new AdminRepository();
