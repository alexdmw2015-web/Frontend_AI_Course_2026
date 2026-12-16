const { createApp } = require('./src/app');

const PORT = process.env.PORT || 4000;
const app = createApp();

app.listen(PORT, () => {
  console.log(`Property Rental Dashboard API running on http://localhost:${PORT}`);
});
