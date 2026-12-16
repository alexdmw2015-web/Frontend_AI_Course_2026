const { sendError } = require('../utils/response');

function notFound(req, res) {
  return sendError(res, 404, `Route ${req.method} ${req.originalUrl} not found`, 'NOT_FOUND');
}

module.exports = { notFound };
