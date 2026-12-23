import { Router } from "express";
import { PayTaxRequestSchema } from "@domo/contracts";
import { payAnnualTax, payMonthlyExpenses } from "@domo/game-engine";
import { asyncHandler, requireParam } from "../../middleware/errorHandler.js";
import type { SaveRepository } from "../../repositories/saveRepository.js";
import { serializeGameSave } from "../../serializers/gameStateSerializer.js";

export function createTaxesRouter(deps: { repository: SaveRepository }): Router {
  const router = Router();

  router.post(
    "/saves/:saveId/taxes/pay-monthly",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const body = PayTaxRequestSchema.parse(req.body ?? {});

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: payMonthlyExpenses(current.state),
          result: undefined,
        })
      );

      res.json({ save: serializeGameSave(save) });
    })
  );

  router.post(
    "/saves/:saveId/taxes/pay-annual",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const body = PayTaxRequestSchema.parse(req.body ?? {});

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: payAnnualTax(current.state),
          result: undefined,
        })
      );

      res.json({ save: serializeGameSave(save) });
    })
  );

  return router;
}
