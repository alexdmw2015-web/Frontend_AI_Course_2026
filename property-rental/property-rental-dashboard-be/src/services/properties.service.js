const propertyStore = require('../store/propertyStore');
const { HttpError } = require('../utils/httpError');
const { PROPERTY_STATUSES, PROPERTY_TYPES } = require('../data/seed');
const { validateStatus } = require('../middleware/validate');
const { formatProperty } = require('../utils/propertyFormat');

function filterProperties(properties, { search, status, propertyType }) {
  let result = [...properties];

  if (search) {
    const query = search.toLowerCase().trim();
    result = result.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        p.address.toLowerCase().includes(query) ||
        p.owner.toLowerCase().includes(query)
    );
  }

  if (status) {
    if (!PROPERTY_STATUSES.includes(status)) {
      throw new HttpError(
        400,
        `Invalid status filter. Allowed values: ${PROPERTY_STATUSES.join(', ')}`,
        'VALIDATION_ERROR',
        { field: 'status', allowed: PROPERTY_STATUSES }
      );
    }
    result = result.filter((p) => p.status === status);
  }

  if (propertyType) {
    if (!PROPERTY_TYPES.includes(propertyType)) {
      throw new HttpError(
        400,
        `Invalid propertyType filter. Allowed values: ${PROPERTY_TYPES.join(', ')}`,
        'VALIDATION_ERROR',
        { field: 'propertyType', allowed: PROPERTY_TYPES }
      );
    }
    result = result.filter((p) => p.propertyType === propertyType);
  }

  return result;
}

function getProperties(filters) {
  const all = propertyStore.getAll();
  const filtered = filterProperties(all, filters);

  return {
    properties: filtered.map((property) => formatProperty(property)),
    meta: {
      total: filtered.length,
      filters: {
        search: filters.search || null,
        status: filters.status || null,
        propertyType: filters.propertyType || null,
      },
    },
  };
}

function getPropertyById(id) {
  const property = propertyStore.findById(id);
  if (!property) {
    throw new HttpError(404, `Property with id "${id}" not found`, 'NOT_FOUND');
  }
  return formatProperty(property, { includeNotes: true });
}

function updatePropertyStatus(id, status) {
  validateStatus(status);
  const updated = propertyStore.updateById(id, { status });
  if (!updated) {
    throw new HttpError(404, `Property with id "${id}" not found`, 'NOT_FOUND');
  }
  return formatProperty(updated);
}

module.exports = {
  getProperties,
  getPropertyById,
  updatePropertyStatus,
};
