const { HttpError } = require('../utils/httpError');
const { PROPERTY_TYPES, PROPERTY_STATUSES } = require('../data/seed');

function requireField(value, fieldName) {
  if (value === undefined || value === null || value === '') {
    throw new HttpError(400, `${fieldName} is required`, 'VALIDATION_ERROR', {
      field: fieldName,
    });
  }
}

function requireEnum(value, allowed, fieldName) {
  requireField(value, fieldName);
  if (!allowed.includes(value)) {
    throw new HttpError(
      400,
      `Invalid ${fieldName}. Allowed values: ${allowed.join(', ')}`,
      'VALIDATION_ERROR',
      { field: fieldName, allowed }
    );
  }
}

function requireString(value, fieldName, { minLength = 1, maxLength = 1000 } = {}) {
  requireField(value, fieldName);
  if (typeof value !== 'string') {
    throw new HttpError(400, `${fieldName} must be a string`, 'VALIDATION_ERROR', {
      field: fieldName,
    });
  }
  const trimmed = value.trim();
  if (trimmed.length < minLength) {
    throw new HttpError(
      400,
      `${fieldName} must be at least ${minLength} characters`,
      'VALIDATION_ERROR',
      { field: fieldName }
    );
  }
  if (trimmed.length > maxLength) {
    throw new HttpError(
      400,
      `${fieldName} must be at most ${maxLength} characters`,
      'VALIDATION_ERROR',
      { field: fieldName }
    );
  }
  return trimmed;
}

function validateStatus(status) {
  requireEnum(status, PROPERTY_STATUSES, 'status');
}

function validatePropertyType(propertyType) {
  requireEnum(propertyType, PROPERTY_TYPES, 'propertyType');
}

function validateNoteText(text) {
  return requireString(text, 'text', { minLength: 1, maxLength: 1000 });
}

module.exports = {
  validateStatus,
  validatePropertyType,
  validateNoteText,
  requireField,
};
