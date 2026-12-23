import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import { ZodError } from "zod";
import {
  CreditLimitRequestSchema,
  MARKET_SETTLEMENT_DAYS,
} from "@domo/contracts";
import {
  calculateCreditLimitCents,
  getCatalogSummary,
  getCreditLimitMultiplier,
  toNewGameConfigDto,
} from "@domo/game-engine";
import { buildOpenApiDocument } from "./config/openapi.js";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req: Request, res: Response) => {
    res.json({
      status: "ok",
      service: "domo-profundo-api",
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/api/v1/config/defaults", (_req: Request, res: Response) => {
    res.json({
      newGame: toNewGameConfigDto(),
      marketSettlementDays: MARKET_SETTLEMENT_DAYS,
      creditLimitMultipliers: {
        baixo: getCreditLimitMultiplier("baixo"),
        medio: getCreditLimitMultiplier("medio"),
        alto: getCreditLimitMultiplier("alto"),
      },
    });
  });

  app.post("/api/v1/banking/credit-limit/preview", (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = CreditLimitRequestSchema.parse(req.body);
      const patrimonioCents = BigInt(input.patrimonioCents);
      const creditLimitCents = calculateCreditLimitCents(patrimonioCents, input.tier);

      res.json({
        patrimonioCents: patrimonioCents.toString(),
        tier: input.tier,
        multiplier: getCreditLimitMultiplier(input.tier),
        creditLimitCents: creditLimitCents.toString(),
      });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/v1/catalogs/summary", (_req: Request, res: Response) => {
    res.json(getCatalogSummary());
  });

  app.get("/api/docs/openapi.json", (_req: Request, res: Response) => {
    res.json(buildOpenApiDocument());
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ZodError) {
      res.status(400).json({
        error: "VALIDATION_ERROR",
        details: err.flatten(),
      });
      return;
    }

    res.status(500).json({
      error: "INTERNAL_SERVER_ERROR",
    });
  });

  return app;
}
