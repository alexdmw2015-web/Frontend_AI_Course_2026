const propertyStore = require('../store/propertyStore');

function getDashboardStats() {
  const properties = propertyStore.getAll();
  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;

  const stats = {
    totalProperties: properties.length,
    availableCount: 0,
    rentedCount: 0,
    maintenanceCount: 0,
    pendingCount: 0,
    averagePrice: 0,
    totalMonthlyRevenue: 0,
    recentlyUpdatedCount: 0,
  };

  let priceSum = 0;

  for (const property of properties) {
    priceSum += property.price;

    switch (property.status) {
      case 'available':
        stats.availableCount++;
        break;
      case 'rented':
        stats.rentedCount++;
        stats.totalMonthlyRevenue += property.price;
        break;
      case 'maintenance':
        stats.maintenanceCount++;
        break;
      case 'pending':
        stats.pendingCount++;
        break;
    }

    if (new Date(property.lastUpdated).getTime() >= sevenDaysAgo) {
      stats.recentlyUpdatedCount++;
    }
  }

  stats.averagePrice =
    properties.length > 0 ? Math.round(priceSum / properties.length) : 0;

  return stats;
}

module.exports = { getDashboardStats };
