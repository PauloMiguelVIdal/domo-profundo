import crypto from "node:crypto";
import { Router } from "express";
import { PlaceMarketOrderRequestSchema, SectorCodeSchema } from "@domo/contracts";
import {
  getProductMarketUnitPriceCents,
  placeMarketOrder,
  PRODUCTS_CATALOG,
} from "@domo/game-engine";
import { asyncHandler, requireParam } from "../../middleware/errorHandler.js";
import { NotFoundError, type SaveRepository } from "../../repositories/saveRepository.js";
import { serializeGameSave } from "../../serializers/gameStateSerializer.js";

export function createMarketRouter(deps: { repository: SaveRepository }): Router {
  const router = Router();

  router.get(
    "/saves/:saveId/market/prices",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const stored = await deps.repository.findById(saveId);
      if (!stored) {
        throw new NotFoundError(`Save "${saveId}" not found`);
      }

      const sectorFilter =
        typeof req.query.sector === "string" && req.query.sector.length > 0
          ? SectorCodeSchema.parse(req.query.sector)
          : undefined;

      const products = sectorFilter
        ? PRODUCTS_CATALOG.filter((p) => p.sector === sectorFilter)
        : PRODUCTS_CATALOG;

      const prices = products.map((p) => ({
        productId: p.id,
        name: p.name,
        sector: p.sector,
        storageCategory: p.storageCategory,
        slotSize: p.slotSize,
        basePriceCents: p.basePriceCents,
        unitPriceCents: getProductMarketUnitPriceCents(stored.state, p.id).toString(),
      }));

      res.json({
        day: stored.state.day,
        globalEconomy: stored.state.globalEconomy,
        prices,
      });
    })
  );

  router.post(
    "/saves/:saveId/market/orders",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const body = PlaceMarketOrderRequestSchema.parse(req.body);
      const orderId = crypto.randomUUID();

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: placeMarketOrder(current.state, {
            productId: body.productId,
            side: body.side,
            quantity: body.quantity,
            orderId,
          }),
          result: undefined,
        })
      );

      res.status(201).json({
        orderId,
        save: serializeGameSave(save),
      });
    })
  );

  return router;
}
