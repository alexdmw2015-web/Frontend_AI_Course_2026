const propertiesService = require('../services/properties.service');
const { sendSuccess } = require('../utils/response');

function listProperties(req, res) {
  const { search, status, propertyType } = req.query;
  const { properties, meta } = propertiesService.getProperties({
    search,
    status,
    propertyType,
  });
  return sendSuccess(res, properties, meta);
}

function getProperty(req, res) {
  const property = propertiesService.getPropertyById(req.params.id);
  return sendSuccess(res, property);
}

function updateStatus(req, res) {
  const property = propertiesService.updatePropertyStatus(
    req.params.id,
    req.body.status
  );
  return sendSuccess(res, property);
}

module.exports = {
  listProperties,
  getProperty,
  updateStatus,
};
