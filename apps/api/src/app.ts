import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import {
  CreditLimitRequestSchema,
  MARKET_SETTLEMENT_DAYS,
} from "@domo/contracts";
import {
  calculateCreditLimitCents,
  createSeededRng,
  getCatalogSummary,
  getCreditLimitMultiplier,
  toNewGameConfigDto,
  type RngFn,
} from "@domo/game-engine";
import { buildOpenApiDocument } from "./config/openapi.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { createBankingRouter } from "./modules/banking/banking.routes.js";
import { createBuildingsRouter } from "./modules/buildings/buildings.routes.js";
import { createMarketRouter } from "./modules/market/market.routes.js";
import { createProductionRouter } from "./modules/production/production.routes.js";
import { createSavesRouter } from "./modules/saves/saves.routes.js";
import { createTaxesRouter } from "./modules/taxes/taxes.routes.js";
import { createTickRouter } from "./modules/tick/tick.routes.js";
import { InMemorySaveRepository } from "./repositories/inMemorySaveRepository.js";
import type { SaveRepository } from "./repositories/saveRepository.js";

export interface CreateAppOptions {
  repository?: SaveRepository;
  rngFactory?: (seed?: number) => RngFn;
}

export function createApp(options: CreateAppOptions = {}) {
  const repository = options.repository ?? new InMemorySaveRepository();
  const rngFactory =
    options.rngFactory ?? ((seed?: number) => (seed !== undefined ? createSeededRng(seed) : Math.random));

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

  app.post(
    "/api/v1/banking/credit-limit/preview",
    (req: Request, res: Response, next: NextFunction) => {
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
    }
  );

  app.get("/api/v1/catalogs/summary", (_req: Request, res: Response) => {
    res.json(getCatalogSummary());
  });

  app.get("/api/docs/openapi.json", (_req: Request, res: Response) => {
    res.json(buildOpenApiDocument());
  });

  app.use("/api/v1", createSavesRouter({ repository }));
  app.use("/api/v1", createTickRouter({ repository, rngFactory }));
  app.use("/api/v1", createBuildingsRouter({ repository }));
  app.use("/api/v1", createMarketRouter({ repository }));
  app.use("/api/v1", createProductionRouter({ repository, rngFactory }));
  app.use("/api/v1", createBankingRouter({ repository }));
  app.use("/api/v1", createTaxesRouter({ repository }));

  app.use(errorHandler);

  return app;
}
