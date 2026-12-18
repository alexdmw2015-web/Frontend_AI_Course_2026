import { OrderPriority, OrderStatus } from './order.model';

export interface OrderStats {
  totalOrders: number;
  totalRevenue: number;
  avgOrderValue: number;
  pendingOrders: number;
  urgentOrders: number;
  byStatus: Partial<Record<OrderStatus, number>>;
  byPriority: Partial<Record<OrderPriority, number>>;
}
