const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes');
const { errorHandler } = require('./middleware/errorHandler');
const { notFound } = require('./middleware/notFound');

const API_DELAY_MS = 400;

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api', (req, res, next) => {
    setTimeout(next, API_DELAY_MS);
  });

  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api', apiRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
