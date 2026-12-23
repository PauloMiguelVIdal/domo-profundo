import { Router } from "express";
import { CreateSaveRequestSchema } from "@domo/contracts";
import { createInitialGameState } from "@domo/game-engine";
import { asyncHandler, requireParam } from "../../middleware/errorHandler.js";
import type { SaveRepository } from "../../repositories/saveRepository.js";
import { serializeGameSave, serializeSaveListItem } from "../../serializers/gameStateSerializer.js";

export function createSavesRouter(deps: { repository: SaveRepository }): Router {
  const router = Router();

  router.post(
    "/saves",
    asyncHandler(async (req, res) => {
      const body = CreateSaveRequestSchema.parse(req.body ?? {});
      const initialState = createInitialGameState({
        companyName: body.companyName,
        ...(body.config?.initialDay !== undefined ? { initialDay: body.config.initialDay } : {}),
        ...(body.config?.initialBalanceCents !== undefined
          ? { initialBalanceCents: BigInt(body.config.initialBalanceCents) }
          : {}),
        ...(body.config?.initialCompanyTierKey !== undefined
          ? { initialCompanyTierKey: body.config.initialCompanyTierKey }
          : {}),
      });

      const created = await deps.repository.create({
        userId: body.userId,
        state: initialState,
      });

      res.status(201).json(serializeGameSave(created));
    })
  );

  router.get(
    "/saves",
    asyncHandler(async (req, res) => {
      const userId =
        typeof req.query.userId === "string" && req.query.userId.trim().length > 0
          ? req.query.userId.trim()
          : "local-player";
      const items = await deps.repository.listByUser(userId);
      res.json({
        saves: items.map(serializeSaveListItem),
      });
    })
  );

  router.get(
    "/saves/:saveId",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const stored = await deps.repository.findById(saveId);
      if (!stored) {
        res.status(404).json({
          error: "NOT_FOUND",
          message: `Save "${saveId}" not found`,
        });
        return;
      }
      res.json(serializeGameSave(stored));
    })
  );

  router.delete(
    "/saves/:saveId",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const deleted = await deps.repository.delete(saveId);
      if (!deleted) {
        res.status(404).json({
          error: "NOT_FOUND",
          message: `Save "${saveId}" not found`,
        });
        return;
      }
      res.status(204).send();
    })
  );

  return router;
}
