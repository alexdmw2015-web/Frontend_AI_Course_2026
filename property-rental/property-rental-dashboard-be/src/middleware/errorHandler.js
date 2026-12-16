const { sendError } = require('../utils/response');
const { HttpError } = require('../utils/httpError');

function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return sendError(res, err.statusCode, err.message, err.code, err.details);
  }

  console.error('Unexpected error:', err);
  return sendError(res, 500, 'Internal server error', 'INTERNAL_ERROR');
}

module.exports = { errorHandler };
