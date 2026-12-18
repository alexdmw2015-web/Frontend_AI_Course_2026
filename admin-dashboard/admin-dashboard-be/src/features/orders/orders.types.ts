export const ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export const ORDER_PRIORITIES = ["low", "normal", "high", "urgent"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type OrderPriority = (typeof ORDER_PRIORITIES)[number];

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  status: OrderStatus;
  total: number;
  priority: OrderPriority;
  createdAt: string;
  updatedAt: string;
}

export type OrderSortField = "createdAt" | "total" | "priority" | "status";
