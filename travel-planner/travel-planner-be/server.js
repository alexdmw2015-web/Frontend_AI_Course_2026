const express = require('express');
const cors = require('cors');
const { tripRoutes } = require('./src/routes/tripRoutes');
const { delayMiddleware } = require('./src/middleware/delay');
const { errorHandler } = require('./src/middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(delayMiddleware);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/trips', tripRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Travel Planner API running on http://localhost:${PORT}`);
});
