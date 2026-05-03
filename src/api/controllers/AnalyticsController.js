const analyticsService = require('../../application/services/AnalyticsService');

class AnalyticsController {
  async getSummary(req, res) {
    try {
      const result = await analyticsService.getDashboardSummary();
      return res.status(200).json({
        status: 'success',
        data: result
      });
    } catch (error) {
      return res.status(500).json({
        status: 'error',
        message: 'Gagal mengambil data analytics: ' + error.message
      });
    }
  }
}

module.exports = new AnalyticsController();
