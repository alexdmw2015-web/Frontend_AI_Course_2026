const { tripStore, generateTripId } = require('../store/tripStore');

const VALID_STATUSES = ['planned', 'ongoing', 'completed', 'cancelled'];

function applyFilters(trips, query) {
  let result = [...trips];

  if (query.q) {
    const term = query.q.toLowerCase();
    result = result.filter(
      (t) =>
        t.title.toLowerCase().includes(term) ||
        t.city.toLowerCase().includes(term) ||
        t.country.toLowerCase().includes(term) ||
        t.description.toLowerCase().includes(term)
    );
  }

  if (query.country) {
    const country = query.country.toLowerCase();
    result = result.filter((t) => t.country.toLowerCase().includes(country));
  }

  if (query.city) {
    const city = query.city.toLowerCase();
    result = result.filter((t) => t.city.toLowerCase().includes(city));
  }

  if (query.status) {
    result = result.filter((t) => t.status === query.status);
  }

  if (query.favorite === 'true' || query.favorite === true) {
    result = result.filter((t) => t.isFavorite === true);
  }

  if (query.minBudget) {
    const min = parseFloat(query.minBudget);
    if (!isNaN(min)) result = result.filter((t) => t.budget >= min);
  }

  if (query.maxBudget) {
    const max = parseFloat(query.maxBudget);
    if (!isNaN(max)) result = result.filter((t) => t.budget <= max);
  }

  return result;
}

function searchTrips(query) {
  const all = tripStore.getAll();
  if (!query.q) return all;
  const term = query.q.toLowerCase();
  return all.filter(
    (t) =>
      t.title.toLowerCase().includes(term) ||
      t.city.toLowerCase().includes(term) ||
      t.country.toLowerCase().includes(term)
  );
}

const tripService = {
  getTrips(query = {}) {
    const all = tripStore.getAll();
    const filtered = applyFilters(all, query);
    return { data: filtered, meta: { total: filtered.length } };
  },

  search(query) {
    const results = searchTrips(query);
    const filtered = applyFilters(results, query);
    return { data: filtered, meta: { total: filtered.length } };
  },

  getTripById(id) {
    return tripStore.getById(id);
  },

  updateStatus(id, status) {
    if (!VALID_STATUSES.includes(status)) {
      const err = new Error(`Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`);
      err.status = 400;
      throw err;
    }
    return tripStore.updateStatus(id, status);
  },

  getActivities(id) {
    const trip = tripStore.getById(id);
    if (!trip) return null;
    return trip.activities;
  },

  getWeather(id) {
    const trip = tripStore.getById(id);
    if (!trip) return null;
    return trip.weatherSummary;
  },

  updateNotes(id, notes) {
    if (typeof notes !== 'string') {
      const err = new Error('Notes must be a string');
      err.status = 400;
      throw err;
    }
    return tripStore.updateNotes(id, notes);
  },

  toggleFavorite(id, isFavorite) {
    return tripStore.toggleFavorite(id, isFavorite);
  },

  createTrip(body) {
    const required = ['title', 'country', 'city', 'startDate', 'endDate'];
    for (const field of required) {
      if (!body[field] || String(body[field]).trim() === '') {
        const err = new Error(`${field} is required`);
        err.status = 400;
        throw err;
      }
    }

    if (body.status && !VALID_STATUSES.includes(body.status)) {
      const err = new Error(`Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`);
      err.status = 400;
      throw err;
    }

    const budget = body.budget != null ? Number(body.budget) : 0;
    if (Number.isNaN(budget) || budget < 0) {
      const err = new Error('Budget must be a non-negative number');
      err.status = 400;
      throw err;
    }

    const trip = {
      id: generateTripId(),
      title: String(body.title).trim(),
      country: String(body.country).trim(),
      city: String(body.city).trim(),
      startDate: body.startDate,
      endDate: body.endDate,
      image:
        body.image?.trim() ||
        'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800',
      description: body.description?.trim() || '',
      status: body.status || 'planned',
      budget,
      weatherSummary: body.weatherSummary || {
        temp: 20,
        condition: 'Mild',
        icon: 'partly-cloudy',
      },
      activities: Array.isArray(body.activities) ? body.activities : [],
      notes: body.notes || '',
      isFavorite: false,
    };

    return tripStore.create(trip);
  },

  updateTrip(id, body) {
    const existing = tripStore.getById(id);
    if (!existing) return null;

    const updates = {};

    if (body.title !== undefined) {
      if (String(body.title).trim() === '') {
        const err = new Error('title cannot be empty');
        err.status = 400;
        throw err;
      }
      updates.title = String(body.title).trim();
    }
    if (body.country !== undefined) updates.country = String(body.country).trim();
    if (body.city !== undefined) updates.city = String(body.city).trim();
    if (body.startDate !== undefined) updates.startDate = body.startDate;
    if (body.endDate !== undefined) updates.endDate = body.endDate;
    if (body.image !== undefined) updates.image = body.image.trim();
    if (body.description !== undefined) updates.description = body.description;
    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        const err = new Error(`Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`);
        err.status = 400;
        throw err;
      }
      updates.status = body.status;
    }
    if (body.budget !== undefined) {
      const budget = Number(body.budget);
      if (Number.isNaN(budget) || budget < 0) {
        const err = new Error('Budget must be a non-negative number');
        err.status = 400;
        throw err;
      }
      updates.budget = budget;
    }
    if (body.weatherSummary !== undefined) updates.weatherSummary = body.weatherSummary;

    return tripStore.update(id, updates);
  },
};

module.exports = { tripService, VALID_STATUSES };
