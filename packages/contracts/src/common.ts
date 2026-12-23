import { z } from "zod";

export const SECTOR_CODES = [
  "agricultura",
  "tecnologia",
  "industria",
  "comercio",
  "imobiliario",
  "energia",
] as const;

export const SectorCodeSchema = z.enum(SECTOR_CODES);
export type SectorCode = z.infer<typeof SectorCodeSchema>;

export const ECONOMY_STATES = [
  "recessao",
  "declinio",
  "estavel",
  "progressiva",
  "aquecida",
] as const;

export const EconomyStateSchema = z.enum(ECONOMY_STATES);
export type EconomyState = z.infer<typeof EconomyStateSchema>;

export const CREDIT_TIERS = ["baixo", "medio", "alto"] as const;
export const CreditTierSchema = z.enum(CREDIT_TIERS);
export type CreditTier = z.infer<typeof CreditTierSchema>;

export const CentsStringSchema = z.string().regex(/^\d+$/, "Expected non-negative integer cents string");
export const SignedCentsStringSchema = z.string().regex(/^-?\d+$/, "Expected integer cents string");

export const NewGameConfigSchema = z.object({
  initialDay: z.number().int().min(1).default(1),
  initialBalanceCents: CentsStringSchema.default("10000000"),
  initialCompanyTierKey: z.string().min(1).default("empreendimento_individual"),
});
export type NewGameConfig = z.infer<typeof NewGameConfigSchema>;
