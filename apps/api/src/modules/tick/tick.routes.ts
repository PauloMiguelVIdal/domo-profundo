import { Router } from "express";
import { AdvanceDayRequestSchema } from "@domo/contracts";
import { advanceDay, type RngFn } from "@domo/game-engine";
import { asyncHandler, requireParam } from "../../middleware/errorHandler.js";
import type { SaveRepository } from "../../repositories/saveRepository.js";
import {
  serializeAdvanceDayEvents,
  serializeGameSave,
} from "../../serializers/gameStateSerializer.js";

export function createTickRouter(deps: {
  repository: SaveRepository;
  rngFactory: (seed?: number) => RngFn;
}): Router {
  const router = Router();

  router.post(
    "/saves/:saveId/advance-day",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const body = AdvanceDayRequestSchema.parse(req.body ?? {});

      const { save, result } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => {
          const tick = advanceDay(current.state, deps.rngFactory(body.seed));
          const skipPersist =
            tick.blockedReason !== null && tick.nextState.isBankrupt === current.state.isBankrupt;
          return {
            nextState: tick.nextState,
            result: tick,
            skipPersist,
          };
        }
      );

      res.json({
        advanced: result.blockedReason === null,
        blockedReason: result.blockedReason,
        events: serializeAdvanceDayEvents(result.events),
        save: serializeGameSave(save),
      });
    })
  );

  return router;
}
