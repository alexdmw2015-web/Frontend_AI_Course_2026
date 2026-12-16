const express = require('express');
const propertiesRoutes = require('./properties.routes');
const statsRoutes = require('./stats.routes');

const router = express.Router();

router.use('/properties', propertiesRoutes);
router.use('/stats', statsRoutes);

module.exports = router;
