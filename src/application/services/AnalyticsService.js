const analyticsRepository = require('../../infrastructure/repositories/AnalyticsRepository');

class AnalyticsService {
  async getDashboardSummary() {
    const [messageStats, topQuestions, userGrowth] = await Promise.all([
      analyticsRepository.getMessageStats(),
      analyticsRepository.getTopQuestions(),
      analyticsRepository.getUserGrowth()
    ]);

    return {
      messageStats,
      topQuestions,
      userGrowth
    };
  }
}

module.exports = new AnalyticsService();
