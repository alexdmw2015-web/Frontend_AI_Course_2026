import { OrderPriority, OrderStatus } from '../../models/order.model';

export function normalizeStatus(value: string | undefined | null): OrderStatus {
  const status = (value || 'pending').toLowerCase();

  if (status === 'processing') {
    return 'processing';
  }

  if (status === 'shipped') {
    return 'shipped';
  }

  if (status === 'delivered') {
    return 'delivered';
  }

  if (status === 'cancelled' || status === 'canceled') {
    return 'cancelled';
  }

  return 'pending';
}

export function normalizePriority(value: string | undefined | null): OrderPriority {
  const priority = (value || 'normal').toLowerCase();

  if (priority === 'low') {
    return 'low';
  }

  if (priority === 'medium' || priority === 'normal') {
    return 'normal';
  }

  if (priority === 'high') {
    return 'high';
  }

  if (priority === 'urgent') {
    return 'urgent';
  }

  return 'normal';
}

export function getStatusPillClass(status: OrderStatus): string {
  return `status-${status}`;
}

export function getPriorityPillClass(priority: OrderPriority): string {
  return `priority-${priority}`;
}
