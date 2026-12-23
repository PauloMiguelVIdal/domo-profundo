import { z } from "zod";

export const MARKET_SETTLEMENT_DAYS = 10;

export const MarketOrderSideSchema = z.enum(["buy", "sell"]);
export type MarketOrderSide = z.infer<typeof MarketOrderSideSchema>;

export const CreateMarketOrderSchema = z.object({
  productId: z.string().min(1),
  side: MarketOrderSideSchema,
  quantity: z.number().int().positive(),
});
export type CreateMarketOrderInput = z.infer<typeof CreateMarketOrderSchema>;
