export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export type OrderPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface CustomerInfo {
  name: string;
  email?: string;
  phone?: string;
  company?: string;
}

export interface OrderItem {
  id: string;
  name: string;
  sku?: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerCompany?: string;
  shippingAddress?: string;
  status: OrderStatus;
  priority: OrderPriority;
  total: number;
  createdAt: string;
  updatedAt?: string;
  items?: OrderItem[];
  notes?: string;
}

export interface OrderData extends Order {
  statusLabel: string;
  priorityLabel: string;
  customerInitials: string;
  ageInDays: number;
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
}

export interface UpdateOrderPriorityRequest {
  priority: OrderPriority;
}

export const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled'
];

export const ORDER_PRIORITIES: OrderPriority[] = ['low', 'normal', 'high', 'urgent'];
