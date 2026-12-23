import { Router } from "express";
import {
  BuyBaseBuildingRequestSchema,
  BuyBuildingRequestSchema,
  BuyLicenseRequestSchema,
  SellBuildingRequestSchema,
  UpgradeCompanyTierRequestSchema,
} from "@domo/contracts";
import {
  buyBaseBuilding,
  buyBuilding,
  buyLicense,
  sellBuilding,
  upgradeCompanyTier,
} from "@domo/game-engine";
import { asyncHandler, requireParam } from "../../middleware/errorHandler.js";
import type { SaveRepository } from "../../repositories/saveRepository.js";
import { serializeGameSave } from "../../serializers/gameStateSerializer.js";

export function createBuildingsRouter(deps: { repository: SaveRepository }): Router {
  const router = Router();

  router.post(
    "/saves/:saveId/base-buildings/buy",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const body = BuyBaseBuildingRequestSchema.parse(req.body);

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: buyBaseBuilding(current.state, body.baseId, body.quantity),
          result: undefined,
        })
      );

      res.json({ save: serializeGameSave(save) });
    })
  );

  router.post(
    "/saves/:saveId/licenses/buy",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const body = BuyLicenseRequestSchema.parse(req.body);

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: buyLicense(current.state, body.licenseId),
          result: undefined,
        })
      );

      res.json({ save: serializeGameSave(save) });
    })
  );

  router.post(
    "/saves/:saveId/company-tier/upgrade",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const body = UpgradeCompanyTierRequestSchema.parse(req.body);

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: upgradeCompanyTier(current.state, body.targetTierKey),
          result: undefined,
        })
      );

      res.json({ save: serializeGameSave(save) });
    })
  );

  router.post(
    "/saves/:saveId/buildings/buy",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const body = BuyBuildingRequestSchema.parse(req.body);

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: buyBuilding(current.state, body.buildingId, body.quantity),
          result: undefined,
        })
      );

      res.json({ save: serializeGameSave(save) });
    })
  );

  router.post(
    "/saves/:saveId/buildings/sell",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const body = SellBuildingRequestSchema.parse(req.body);

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: sellBuilding(current.state, body.buildingId, body.quantity),
          result: undefined,
        })
      );

      res.json({ save: serializeGameSave(save) });
    })
  );

  return router;
}
