import cors from "cors";
import express from "express";
import { ordersRouter } from "./features/orders/orders.routes";
import { AppError } from "./shared/errors/AppError";
import { errorHandler } from "./shared/errors/errorHandler";

export const createApp = () => {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({
      data: {
        status: "ok",
        service: "order-management-backend",
      },
    });
  });

  app.use("/orders", ordersRouter);

  app.use((req, _res, next) => {
    next(new AppError(`Route ${req.method} ${req.path} was not found`, 404));
  });

  app.use(errorHandler);

  return app;
};
