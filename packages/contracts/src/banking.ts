import { z } from "zod";
import { CentsStringSchema, CreditTierSchema } from "./common.js";

export const CreditLimitRequestSchema = z.object({
  patrimonioCents: CentsStringSchema,
  tier: CreditTierSchema,
});
export type CreditLimitRequest = z.infer<typeof CreditLimitRequestSchema>;

export const CreditLimitResponseSchema = z.object({
  patrimonioCents: CentsStringSchema,
  tier: CreditTierSchema,
  multiplier: z.number().positive(),
  creditLimitCents: CentsStringSchema,
});
export type CreditLimitResponse = z.infer<typeof CreditLimitResponseSchema>;
