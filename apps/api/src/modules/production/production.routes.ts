import crypto from "node:crypto";
import { Router } from "express";
import {
  AcceptSalesContractRequestSchema,
  GenerateSalesContractsRequestSchema,
  StartProductionRequestSchema,
} from "@domo/contracts";
import {
  acceptSalesContract,
  generateSalesContractsForBuilding,
  startProduction,
  type RngFn,
} from "@domo/game-engine";
import { asyncHandler, requireParam } from "../../middleware/errorHandler.js";
import type { SaveRepository } from "../../repositories/saveRepository.js";
import { serializeGameSave } from "../../serializers/gameStateSerializer.js";

export function createProductionRouter(deps: {
  repository: SaveRepository;
  rngFactory: (seed?: number) => RngFn;
}): Router {
  const router = Router();

  router.post(
    "/saves/:saveId/production/start",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const body = StartProductionRequestSchema.parse(req.body);
      const jobId = crypto.randomUUID();

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: startProduction(current.state, {
            recipeId: body.recipeId,
            batches: body.batches,
            jobId,
          }),
          result: undefined,
        })
      );

      res.status(201).json({
        jobId,
        save: serializeGameSave(save),
      });
    })
  );

  router.post(
    "/saves/:saveId/sales/contracts/generate",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const body = GenerateSalesContractsRequestSchema.parse(req.body);

      const { save, result: generatedCount } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => {
          const generated = generateSalesContractsForBuilding(
            current.state,
            body.buildingId,
            deps.rngFactory(body.seed),
            crypto.randomUUID().slice(0, 8)
          );

          const retained = current.state.salesContracts.filter(
            (c) => c.buildingId !== body.buildingId && c.expiresAtDay >= current.state.day
          );

          return {
            nextState: {
              ...current.state,
              salesContracts: [...retained, ...generated],
            },
            result: generated.length,
          };
        }
      );

      res.json({
        generatedCount,
        save: serializeGameSave(save),
      });
    })
  );

  router.post(
    "/saves/:saveId/sales/contracts/:contractId/accept",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const contractId = requireParam(req.params.contractId, "contractId");
      const body = AcceptSalesContractRequestSchema.parse(req.body ?? {});
      const jobId = crypto.randomUUID();

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: acceptSalesContract(current.state, contractId, jobId),
          result: undefined,
        })
      );

      res.status(201).json({
        jobId,
        save: serializeGameSave(save),
      });
    })
  );

  return router;
}
