const statsService = require('../services/stats.service');
const { sendSuccess } = require('../utils/response');

function getStats(req, res) {
  const stats = statsService.getDashboardStats();
  return sendSuccess(res, stats);
}

module.exports = { getStats };
