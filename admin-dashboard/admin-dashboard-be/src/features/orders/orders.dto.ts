import type { SortOrder } from "../../shared/types/common";
import type { OrderPriority, OrderSortField, OrderStatus } from "./orders.types";

export interface OrderResponseDto {
  id: string;
  orderNumber: string;
  customerName: string;
  status: OrderStatus;
  total: number;
  priority: OrderPriority;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateOrderStatusDto {
  status: OrderStatus;
}

export interface UpdateOrderPriorityDto {
  priority: OrderPriority;
}

export interface OrdersListQueryDto {
  search?: string;
  status?: OrderStatus;
  priority?: OrderPriority;
  sortBy?: OrderSortField;
  order?: SortOrder;
}

export interface OrdersStatsResponseDto {
  totalOrders: number;
  totalRevenue: number;
  avgOrderValue: number;
  pendingOrders: number;
  urgentOrders: number;
  byStatus: Partial<Record<OrderStatus, number>>;
  byPriority: Partial<Record<OrderPriority, number>>;
}
