class HttpError extends Error {
  constructor(statusCode, message, code, details) {
    super(message);
    this.name = 'HttpError';
    this.statusCode = statusCode;
    this.code = code || 'HTTP_ERROR';
    this.details = details;
  }
}

module.exports = { HttpError };
