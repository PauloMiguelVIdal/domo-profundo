import type { NextFunction, Request, RequestHandler, Response } from "express";
import { ZodError } from "zod";
import { DomainError, type DomainErrorCode } from "@domo/game-engine";
import { NotFoundError, VersionConflictError } from "../repositories/saveRepository.js";

export type AsyncRouteHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void>;

export function asyncHandler(handler: AsyncRouteHandler): RequestHandler {
  return (req, res, next) => {
    void handler(req, res, next).catch(next);
  };
}

export function requireParam(value: string | string[] | undefined, name: string): string {
  const normalized = Array.isArray(value) ? value[0] : value;
  if (!normalized || normalized.trim().length === 0) {
    throw new DomainError("INVALID_INPUT", `Missing required route parameter "${name}"`);
  }
  return normalized;
}

const CONFLICT_DOMAIN_CODES = new Set<DomainErrorCode>([
  "ALREADY_EXISTS",
  "LOAN_ACTIVE",
  "CONTRACT_ACTIVE",
  "CONTRACT_NOT_EXPIRED",
  "ALREADY_PAID",
  "ALREADY_REDEEMED",
]);

function mapDomainErrorStatus(code: DomainErrorCode): number {
  if (code === "NOT_FOUND") return 404;
  if (code === "INVALID_INPUT") return 400;
  if (CONFLICT_DOMAIN_CODES.has(code)) return 409;
  return 422;
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: "VALIDATION_ERROR",
      details: err.flatten(),
    });
    return;
  }

  if (err instanceof NotFoundError) {
    res.status(404).json({
      error: "NOT_FOUND",
      message: err.message,
    });
    return;
  }

  if (err instanceof VersionConflictError) {
    res.status(409).json({
      error: "VERSION_CONFLICT",
      message: err.message,
      expectedVersion: err.expectedVersion,
      actualVersion: err.actualVersion,
    });
    return;
  }

  if (err instanceof DomainError) {
    res.status(mapDomainErrorStatus(err.code)).json({
      error: err.code,
      message: err.message,
    });
    return;
  }

  res.status(500).json({
    error: "INTERNAL_SERVER_ERROR",
  });
}
