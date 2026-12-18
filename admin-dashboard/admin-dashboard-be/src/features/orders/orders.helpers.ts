import type { SortOrder } from "../../shared/types/common";
import {
  ORDER_PRIORITIES,
  ORDER_STATUSES,
  type Order,
  type OrderPriority,
  type OrderSortField,
  type OrderStatus,
} from "./orders.types";

const priorityWeight: Record<OrderPriority, number> = {
  low: 1,
  normal: 2,
  high: 3,
  urgent: 4,
};

export const normalizeOrderPriority = (value: string): OrderPriority | undefined => {
  const priority = value.trim().toLowerCase();

  if (priority === "medium" || priority === "normal") {
    return "normal";
  }

  if (isKnownOrderPriority(priority)) {
    return priority;
  }

  return undefined;
};

const statusWeight: Record<OrderStatus, number> = {
  pending: 1,
  processing: 2,
  shipped: 3,
  delivered: 4,
  cancelled: 5,
};

export const isKnownOrderStatus = (value: unknown): value is OrderStatus => {
  return typeof value === "string" && ORDER_STATUSES.includes(value as OrderStatus);
};

export const isKnownOrderPriority = (value: unknown): value is OrderPriority => {
  return typeof value === "string" && ORDER_PRIORITIES.includes(value as OrderPriority);
};

export const isKnownSortField = (value: unknown): value is OrderSortField => {
  return (
    value === "createdAt" ||
    value === "total" ||
    value === "priority" ||
    value === "status"
  );
};

export const normalizeSortOrder = (value: unknown): SortOrder => {
  if (value === "asc" || value === "desc") {
    return value;
  }

  return "desc";
};

export const applyOrderFiltersAndSort = (
  incomingOrders: Order[],
  options: {
    search?: string;
    status?: OrderStatus;
    priority?: OrderPriority;
    sortBy?: OrderSortField;
    order?: SortOrder;
  },
): Order[] => {
  let workingOrders = [...incomingOrders];
  const normalizedSearch = options.search?.trim().toLowerCase();

  if (
    normalizedSearch &&
    normalizedSearch.length > 0 &&
    normalizedSearch !== "null" &&
    normalizedSearch !== "undefined"
  ) {
    workingOrders = workingOrders.filter((order) => {
      const hasOrderNumberMatch = order.orderNumber.toLowerCase().includes(normalizedSearch);
      const hasCustomerMatch = order.customerName.toLowerCase().includes(normalizedSearch);
      const hasLegacyCorporatePrefixMatch =
        order.customerName.toLowerCase().startsWith("the ") &&
        order.customerName.toLowerCase().replace("the ", "").includes(normalizedSearch);

      return hasOrderNumberMatch || hasCustomerMatch || hasLegacyCorporatePrefixMatch;
    });
  }

  if (options.status && ORDER_STATUSES.includes(options.status)) {
    workingOrders = workingOrders.filter((order) => order.status === options.status);
  }

  if (options.priority && ORDER_PRIORITIES.includes(options.priority)) {
    workingOrders = workingOrders.filter((order) => order.priority === options.priority);
  }

  const direction = options.order === "asc" ? 1 : -1;
  const sortBy = options.sortBy || "createdAt";

  workingOrders.sort((first, second) => {
    if (sortBy === "createdAt") {
      return (
        (new Date(first.createdAt).getTime() - new Date(second.createdAt).getTime()) *
        direction
      );
    }

    if (sortBy === "total") {
      return (first.total - second.total) * direction;
    }

    if (sortBy === "priority") {
      return (priorityWeight[first.priority] - priorityWeight[second.priority]) * direction;
    }

    if (sortBy === "status") {
      return (statusWeight[first.status] - statusWeight[second.status]) * direction;
    }

    return (
      (priorityWeight[first.priority] - priorityWeight[second.priority]) *
      direction
    );
  });

  return workingOrders;
};
