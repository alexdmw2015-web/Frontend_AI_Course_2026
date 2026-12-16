function sendSuccess(res, data, meta, statusCode = 200) {
  const payload = { data };
  if (meta) payload.meta = meta;
  return res.status(statusCode).json(payload);
}

function sendError(res, statusCode, message, code, details) {
  return res.status(statusCode).json({
    error: {
      message,
      code: code || 'HTTP_ERROR',
      ...(details ? { details } : {}),
    },
  });
}

module.exports = { sendSuccess, sendError };
