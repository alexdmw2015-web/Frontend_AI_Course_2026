const { mockTrips } = require('../data/mockTrips');

let trips = JSON.parse(JSON.stringify(mockTrips));

const tripStore = {
  getAll() {
    return trips;
  },

  getById(id) {
    return trips.find((t) => t.id === id) || null;
  },

  updateStatus(id, status) {
    const trip = trips.find((t) => t.id === id);
    if (!trip) return null;
    trip.status = status;
    return trip;
  },

  updateNotes(id, notes) {
    const trip = trips.find((t) => t.id === id);
    if (!trip) return null;
    trip.notes = notes;
    return trip;
  },

  toggleFavorite(id, isFavorite) {
    const trip = trips.find((t) => t.id === id);
    if (!trip) return null;
    if (typeof isFavorite === 'boolean') {
      trip.isFavorite = isFavorite;
    } else {
      trip.isFavorite = !trip.isFavorite;
    }
    return trip;
  },

  create(tripData) {
    const trip = { ...tripData };
    trips.push(trip);
    return trip;
  },

  update(id, updates) {
    const trip = trips.find((t) => t.id === id);
    if (!trip) return null;
    Object.assign(trip, updates);
    return trip;
  },
};

function generateTripId() {
  const numericIds = trips
    .map((t) => parseInt(t.id, 10))
    .filter((n) => !Number.isNaN(n));
  const max = numericIds.length ? Math.max(...numericIds) : 0;
  return String(max + 1);
}

module.exports = { tripStore, generateTripId };
