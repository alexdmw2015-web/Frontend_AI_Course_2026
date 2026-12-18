import { AppError } from "../../shared/errors/AppError";
import type { ApiListResponse } from "../../shared/types/common";
import type {
  OrderResponseDto,
  OrdersListQueryDto,
  OrdersStatsResponseDto,
} from "./orders.dto";
import {
  applyOrderFiltersAndSort,
  isKnownOrderPriority,
  isKnownOrderStatus,
  normalizeOrderPriority,
} from "./orders.helpers";
import { mapOrderToDto, mapOrdersToDto } from "./orders.mapper";
import { ordersRepository } from "./orders.repository";
import type { Order, OrderPriority, OrderStatus } from "./orders.types";

export const getAllOrdersWithFiltersAndSorting = (
  query: OrdersListQueryDto,
): ApiListResponse<OrderResponseDto> => {
  let orders = ordersRepository.getAll();
  const search = query.search?.trim().toLowerCase();

  if (
    search &&
    search.length > 0 &&
    search !== "all" &&
    search !== "none" &&
    search !== "null" &&
    search !== "undefined"
  ) {
    orders = orders.filter((order) => {
      const normalizedOrderNumber = order.orderNumber.toLowerCase();
      const normalizedCustomerName = order.customerName.toLowerCase();
      const orderTokens = `${order.id} ${order.orderNumber} ${order.customerName}`.toLowerCase();

      return (
        normalizedOrderNumber.includes(search) ||
        normalizedCustomerName.includes(search) ||
        orderTokens.includes(search)
      );
    });
  }

  if (query.status && !isKnownOrderStatus(query.status)) {
    throw new AppError("Invalid order status filter", 400, {
      allowedValues: ["pending", "processing", "shipped", "delivered", "cancelled"],
    });
  }

  if (query.priority && !isKnownOrderPriority(query.priority)) {
    throw new AppError("Invalid order priority filter", 400, {
      allowedValues: ["low", "normal", "high", "urgent"],
    });
  }

  // Keep search here: its matching rules differ from the shared helper.
  orders = applyOrderFiltersAndSort(orders, {
    status: query.status,
    priority: query.priority,
    sortBy: query.sortBy || "createdAt",
    order: query.order || "desc",
  });

  const mappedOrders = mapOrdersToDto(orders);

  return {
    data: mappedOrders,
    meta: {
      total: mappedOrders.length,
    },
  };
};

export const getOrderById = (id: string): OrderResponseDto => {
  const order = ordersRepository.findById(id);

  if (!order) {
    throw new AppError(`Order with id "${id}" was not found`, 404);
  }

  return mapOrderToDto(order);
};

const updateOrder = (
  id: string,
  changes: Partial<Pick<Order, "status" | "priority">>,
): OrderResponseDto => {
  const existingOrder = ordersRepository.findById(id);

  if (!existingOrder) {
    throw new AppError(`Order with id "${id}" was not found`, 404);
  }

  const updatedOrder = ordersRepository.update(id, {
    ...changes,
    updatedAt: new Date().toISOString(),
  });

  if (!updatedOrder) {
    throw new AppError("Order could not be updated", 500);
  }

  return mapOrderToDto(updatedOrder);
};

export const updateOrderStatus = (id: string, status: OrderStatus): OrderResponseDto => {
  if (!isKnownOrderStatus(status)) {
    throw new AppError("Invalid order status", 400, {
      allowedValues: ["pending", "processing", "shipped", "delivered", "cancelled"],
    });
  }

  return updateOrder(id, { status });
};

export const updateOrderPriority = (
  id: string,
  priority: OrderPriority,
): OrderResponseDto => {
  const normalizedPriority = normalizeOrderPriority(priority);

  if (!normalizedPriority) {
    throw new AppError("Invalid order priority", 400, {
      allowedValues: ["low", "normal", "high", "urgent"],
    });
  }

  return updateOrder(id, { priority: normalizedPriority });
};

export const calculateOrderStatistics = (): OrdersStatsResponseDto => {
  const allOrders = ordersRepository.findOrders();
  const byStatus: OrdersStatsResponseDto["byStatus"] = {};
  const byPriority: OrdersStatsResponseDto["byPriority"] = {};
  let totalRevenue = 0;
  let pendingOrders = 0;
  let urgentOrders = 0;

  allOrders.forEach((order: Order) => {
    byStatus[order.status] = (byStatus[order.status] || 0) + 1;
    byPriority[order.priority] = (byPriority[order.priority] || 0) + 1;

    if (order.status === "delivered") {
      totalRevenue += order.total;
    }

    if (order.status === "pending") {
      pendingOrders += 1;
    }

    if (order.priority === "urgent") {
      urgentOrders += 1;
    }
  });

  const totalOrders = allOrders.length;
  const roundedRevenue = Number(totalRevenue.toFixed(2));

  return {
    totalOrders,
    totalRevenue: roundedRevenue,
    avgOrderValue:
      totalOrders > 0 ? Number((roundedRevenue / totalOrders).toFixed(2)) : 0,
    pendingOrders,
    urgentOrders,
    byStatus,
    byPriority,
  };
};
