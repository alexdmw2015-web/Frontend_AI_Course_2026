import type { OrderResponseDto } from "./orders.dto";
import type { Order } from "./orders.types";

export const mapOrderToDto = (order: Order): OrderResponseDto => {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    status: order.status,
    total: Number(order.total.toFixed(2)),
    priority: order.priority,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
};

export const mapOrdersToDto = (orders: Order[]): OrderResponseDto[] => {
  return orders.map((order) => mapOrderToDto(order));
};
