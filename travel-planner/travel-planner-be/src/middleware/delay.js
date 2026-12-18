function delayMiddleware(req, res, next) {
  const ms = 200 + Math.floor(Math.random() * 400);
  setTimeout(next, ms);
}

module.exports = { delayMiddleware };
