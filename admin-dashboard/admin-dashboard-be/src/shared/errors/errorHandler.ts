import type { ErrorRequestHandler } from "express";
import { AppError } from "./AppError";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
    return;
  }

  console.error("Unexpected error:", err);

  res.status(500).json({
    error: {
      message: "Internal server error",
    },
  });
};
