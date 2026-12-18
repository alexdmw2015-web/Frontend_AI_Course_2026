const { tripService } = require('../services/tripService');

const tripController = {
  getTrips(req, res, next) {
    try {
      const result = tripService.getTrips(req.query);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  searchTrips(req, res, next) {
    try {
      const result = tripService.search(req.query);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  getTripById(req, res, next) {
    try {
      const trip = tripService.getTripById(req.params.id);
      if (!trip) {
        return res.status(404).json({ error: 'Trip not found' });
      }
      res.json({ data: trip });
    } catch (err) {
      next(err);
    }
  },

  updateStatus(req, res, next) {
    try {
      const { status } = req.body;
      if (!status) {
        return res.status(400).json({ error: 'Status is required' });
      }
      const trip = tripService.updateStatus(req.params.id, status);
      if (!trip) {
        return res.status(404).json({ error: 'Trip not found' });
      }
      res.json({ data: trip });
    } catch (err) {
      if (err.status === 400) {
        return res.status(400).json({ error: err.message });
      }
      next(err);
    }
  },

  getActivities(req, res, next) {
    try {
      const activities = tripService.getActivities(req.params.id);
      if (activities === null) {
        return res.status(404).json({ error: 'Trip not found' });
      }
      res.json({ data: activities, meta: { total: activities.length } });
    } catch (err) {
      next(err);
    }
  },

  getWeather(req, res, next) {
    try {
      const weather = tripService.getWeather(req.params.id);
      if (weather === null) {
        return res.status(404).json({ error: 'Trip not found' });
      }
      res.json({ data: { weatherSummary: weather } });
    } catch (err) {
      next(err);
    }
  },

  updateNotes(req, res, next) {
    try {
      const { notes } = req.body;
      if (notes === undefined) {
        return res.status(400).json({ error: 'Notes field is required' });
      }
      const trip = tripService.updateNotes(req.params.id, notes);
      if (!trip) {
        return res.status(404).json({ error: 'Trip not found' });
      }
      res.json({ data: trip });
    } catch (err) {
      if (err.status === 400) {
        return res.status(400).json({ error: err.message });
      }
      next(err);
    }
  },

  toggleFavorite(req, res, next) {
    try {
      const { isFavorite } = req.body;
      const trip = tripService.toggleFavorite(req.params.id, isFavorite);
      if (!trip) {
        return res.status(404).json({ error: 'Trip not found' });
      }
      res.json({ data: trip });
    } catch (err) {
      next(err);
    }
  },

  createTrip(req, res, next) {
    try {
      const trip = tripService.createTrip(req.body);
      res.status(201).json({ data: trip });
    } catch (err) {
      if (err.status === 400) {
        return res.status(400).json({ error: err.message });
      }
      next(err);
    }
  },

  updateTrip(req, res, next) {
    try {
      const trip = tripService.updateTrip(req.params.id, req.body);
      if (!trip) {
        return res.status(404).json({ error: 'Trip not found' });
      }
      res.json({ data: trip });
    } catch (err) {
      if (err.status === 400) {
        return res.status(400).json({ error: err.message });
      }
      next(err);
    }
  },
};

module.exports = { tripController };
