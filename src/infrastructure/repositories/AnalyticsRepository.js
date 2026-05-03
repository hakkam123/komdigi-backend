const prisma = require('../database/prisma');

class AnalyticsRepository {
  /**
   * Mendapatkan statistik total pesan per hari dalam 7 hari terakhir
   * Contoh penggunaan Raw SQL di Prisma
   */
  async getMessageStats() {
    return prisma.$queryRaw`
      SELECT 
        DATE(timestamp) as date, 
        COUNT(*) as count 
      FROM messages 
      WHERE timestamp > NOW() - INTERVAL '7 days'
      GROUP BY DATE(timestamp)
      ORDER BY date ASC
    `;
  }

  /**
   * Mendapatkan pertanyaan yang paling sering ditanyakan
   */
  async getTopQuestions() {
    return prisma.$queryRaw`
      SELECT 
        action, 
        details->>'question' as question, 
        COUNT(*) as total
      FROM interaction_logs
      WHERE action = 'ask_question'
      GROUP BY action, question
      ORDER BY total DESC
      LIMIT 10
    `;
  }

  /**
   * Mendapatkan total user baru per bulan
   */
  async getUserGrowth() {
    return prisma.$queryRaw`
      SELECT 
        TO_CHAR("createdAt", 'YYYY-MM') as month,
        COUNT(*) as total
      FROM users
      GROUP BY month
      ORDER BY month DESC
    `;
  }
  /**
   * Mencatat interaksi user (menggantikan analyticsStore in-memory)
   */
  async logInteraction({ waId, action, details }) {
    // Cari user berdasarkan nomor WhatsApp (waId di sini adalah phone number)
    let user = await prisma.whatsAppUser.findFirst({
      where: { phoneNumber: waId }
    });

    // Jika user belum ada, buat baru
    if (!user) {
      user = await prisma.whatsAppUser.create({
        data: { phoneNumber: waId }
      });
    }

    return prisma.interactionLog.create({
      data: {
        userId: user.id,
        action,
        details
      }
    });
  }
}

module.exports = new AnalyticsRepository();
