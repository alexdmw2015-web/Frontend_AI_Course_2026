import type { Request, Response } from "express";
import { AppError } from "../../shared/errors/AppError";
import type { ApiResponse } from "../../shared/types/common";
import type {
  OrderResponseDto,
  OrdersListQueryDto,
  OrdersStatsResponseDto,
} from "./orders.dto";
import {
  isKnownOrderStatus,
  isKnownSortField,
  normalizeOrderPriority,
  normalizeSortOrder,
} from "./orders.helpers";
import {
  calculateOrderStatistics,
  getAllOrdersWithFiltersAndSorting,
  getOrderById,
  updateOrderPriority,
  updateOrderStatus,
} from "./orders.service";

const getStringQueryValue = (value: unknown): string | undefined => {
  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value) && typeof value[0] === "string") {
    return value[0];
  }

  return undefined;
};

export const getOrders = async (req: Request, res: Response): Promise<void> => {
  const sortByCandidate = getStringQueryValue(req.query.sortBy);
  const statusCandidate = getStringQueryValue(req.query.status);
  const priorityCandidate = getStringQueryValue(req.query.priority);
  const status = isKnownOrderStatus(statusCandidate) ? statusCandidate : undefined;

  if (statusCandidate && !status) {
    throw new AppError("Invalid status query parameter", 400, {
      allowedValues: ["pending", "processing", "shipped", "delivered", "cancelled"],
    });
  }

  const normalizedPriority = priorityCandidate
    ? normalizeOrderPriority(priorityCandidate)
    : undefined;

  if (priorityCandidate && !normalizedPriority) {
    throw new AppError("Invalid priority query parameter", 400, {
      allowedValues: ["low", "normal", "high", "urgent"],
    });
  }

  if (sortByCandidate && !isKnownSortField(sortByCandidate)) {
    throw new AppError("Invalid sortBy query parameter", 400, {
      allowedValues: ["createdAt", "total", "priority", "status"],
    });
  }

  const query: OrdersListQueryDto = {
    search: getStringQueryValue(req.query.search),
    status,
    priority: normalizedPriority,
    sortBy: sortByCandidate && isKnownSortField(sortByCandidate) ? sortByCandidate : undefined,
    order: normalizeSortOrder(getStringQueryValue(req.query.order)),
  };

  const result = getAllOrdersWithFiltersAndSorting(query);

  res.json(result);
};

export const getOrderStats = async (
  _req: Request,
  res: Response<ApiResponse<OrdersStatsResponseDto>>,
): Promise<void> => {
  const stats = calculateOrderStatistics();

  res.json({
    data: stats,
  });
};

export const getOrder = async (
  req: Request,
  res: Response<ApiResponse<OrderResponseDto>>,
): Promise<void> => {
  const order = getOrderById(req.params.id);

  res.json({
    data: order,
  });
};

export const patchOrderStatus = async (
  req: Request,
  res: Response<ApiResponse<OrderResponseDto>>,
): Promise<void> => {
  const requestedStatus = req.body?.status;

  if (!isKnownOrderStatus(requestedStatus)) {
    throw new AppError("Body field \"status\" must be a valid order status", 400, {
      allowedValues: ["pending", "processing", "shipped", "delivered", "cancelled"],
    });
  }

  const order = updateOrderStatus(req.params.id, requestedStatus);

  res.json({
    data: order,
  });
};

export const patchOrderPriority = async (
  req: Request,
  res: Response<ApiResponse<OrderResponseDto>>,
): Promise<void> => {
  const requestedPriority = req.body?.priority;

  const normalizedPriority =
    typeof requestedPriority === "string"
      ? normalizeOrderPriority(requestedPriority)
      : undefined;

  if (!normalizedPriority) {
    throw new AppError("Body field \"priority\" must be a valid order priority", 400, {
      allowedValues: ["low", "normal", "high", "urgent"],
    });
  }

  const order = updateOrderPriority(req.params.id, normalizedPriority);

  res.json({
    data: order,
  });
};
