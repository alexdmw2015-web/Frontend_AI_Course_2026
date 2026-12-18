/**
 * Proxies /api/* to the backend. The /api prefix avoids clashing with Angular routes
 * like /orders and /orders/:id (without it, refreshing those URLs returns API JSON).
 */
module.exports = {
  '/api': {
    target: 'http://localhost:3000',
    secure: false,
    changeOrigin: true,
    pathRewrite: {
      '^/api': ''
    }
  }
};
