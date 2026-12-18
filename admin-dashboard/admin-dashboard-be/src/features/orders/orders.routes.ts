import { Router } from "express";
import { asyncHandler } from "../../shared/middleware/asyncHandler";
import {
  getOrder,
  getOrders,
  getOrderStats,
  patchOrderPriority,
  patchOrderStatus,
} from "./orders.controller";

export const ordersRouter = Router();

ordersRouter.get("/", asyncHandler(getOrders));
ordersRouter.get("/stats", asyncHandler(getOrderStats));
ordersRouter.get("/:id", asyncHandler(getOrder));
ordersRouter.patch("/:id/status", asyncHandler(patchOrderStatus));
ordersRouter.patch("/:id/priority", asyncHandler(patchOrderPriority));
