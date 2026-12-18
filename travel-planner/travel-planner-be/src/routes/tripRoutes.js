const express = require('express');
const { tripController } = require('../controllers/tripController');

const router = express.Router();

router.get('/search', tripController.searchTrips);
router.get('/', tripController.getTrips);
router.post('/', tripController.createTrip);
router.get('/:id/activities', tripController.getActivities);
router.get('/:id/weather', tripController.getWeather);
router.get('/:id', tripController.getTripById);
router.put('/:id', tripController.updateTrip);
router.patch('/:id/status', tripController.updateStatus);
router.put('/:id/notes', tripController.updateNotes);
router.post('/:id/favorite', tripController.toggleFavorite);

module.exports = { tripRoutes: router };
