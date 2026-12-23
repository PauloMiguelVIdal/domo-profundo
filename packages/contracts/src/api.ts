import { z } from "zod";
import { BaseBuildingIdSchema } from "./catalogs.js";
import { CentsStringSchema, NewGameConfigSchema } from "./common.js";
import { MarketOrderSideSchema } from "./market.js";

export const ExpectedVersionSchema = z.number().int().positive().optional();

export const CreateSaveRequestSchema = z.object({
  companyName: z.string().trim().min(1).max(80).default("Nova Empresa"),
  userId: z.string().trim().min(1).max(64).default("local-player"),
  config: NewGameConfigSchema.partial().optional(),
});
export type CreateSaveRequest = z.infer<typeof CreateSaveRequestSchema>;

export const AdvanceDayRequestSchema = z.object({
  expectedVersion: ExpectedVersionSchema,
  seed: z.number().int().optional(),
});
export type AdvanceDayRequest = z.infer<typeof AdvanceDayRequestSchema>;

export const BuyBaseBuildingRequestSchema = z.object({
  baseId: BaseBuildingIdSchema,
  quantity: z.number().int().positive().default(1),
  expectedVersion: ExpectedVersionSchema,
});
export type BuyBaseBuildingRequest = z.infer<typeof BuyBaseBuildingRequestSchema>;

export const BuyLicenseRequestSchema = z.object({
  licenseId: z.string().min(1),
  expectedVersion: ExpectedVersionSchema,
});
export type BuyLicenseRequest = z.infer<typeof BuyLicenseRequestSchema>;

export const UpgradeCompanyTierRequestSchema = z.object({
  targetTierKey: z.string().min(1),
  expectedVersion: ExpectedVersionSchema,
});
export type UpgradeCompanyTierRequest = z.infer<typeof UpgradeCompanyTierRequestSchema>;

export const BuyBuildingRequestSchema = z.object({
  buildingId: z.string().min(1),
  quantity: z.number().int().positive().default(1),
  expectedVersion: ExpectedVersionSchema,
});
export type BuyBuildingRequest = z.infer<typeof BuyBuildingRequestSchema>;

export const SellBuildingRequestSchema = z.object({
  buildingId: z.string().min(1),
  quantity: z.number().int().positive().default(1),
  expectedVersion: ExpectedVersionSchema,
});
export type SellBuildingRequest = z.infer<typeof SellBuildingRequestSchema>;

export const PlaceMarketOrderRequestSchema = z.object({
  productId: z.string().min(1),
  side: MarketOrderSideSchema,
  quantity: z.number().int().positive(),
  expectedVersion: ExpectedVersionSchema,
});
export type PlaceMarketOrderRequest = z.infer<typeof PlaceMarketOrderRequestSchema>;

export const StartProductionRequestSchema = z.object({
  recipeId: z.string().min(1),
  batches: z.number().int().positive(),
  expectedVersion: ExpectedVersionSchema,
});
export type StartProductionRequest = z.infer<typeof StartProductionRequestSchema>;

export const GenerateSalesContractsRequestSchema = z.object({
  buildingId: z.string().min(1),
  seed: z.number().int().optional(),
  expectedVersion: ExpectedVersionSchema,
});
export type GenerateSalesContractsRequest = z.infer<typeof GenerateSalesContractsRequestSchema>;

export const AcceptSalesContractRequestSchema = z.object({
  expectedVersion: ExpectedVersionSchema,
});
export type AcceptSalesContractRequest = z.infer<typeof AcceptSalesContractRequestSchema>;

export const OpenBankContractRequestSchema = z.object({
  bankId: z.string().min(1),
  cardId: z.string().min(1),
  durationDays: z.union([z.literal(90), z.literal(180), z.literal(360)]),
  expectedVersion: ExpectedVersionSchema,
});
export type OpenBankContractRequest = z.infer<typeof OpenBankContractRequestSchema>;

export const CloseBankContractRequestSchema = z.object({
  expectedVersion: ExpectedVersionSchema,
});
export type CloseBankContractRequest = z.infer<typeof CloseBankContractRequestSchema>;

export const TakeLoanRequestSchema = z.object({
  contractId: z.string().min(1),
  principalCents: CentsStringSchema,
  installments: z.union([z.literal(3), z.literal(6), z.literal(12)]),
  expectedVersion: ExpectedVersionSchema,
});
export type TakeLoanRequest = z.infer<typeof TakeLoanRequestSchema>;

export const PayLoanRequestSchema = z.object({
  expectedVersion: ExpectedVersionSchema,
});
export type PayLoanRequest = z.infer<typeof PayLoanRequestSchema>;

export const CreateInvestmentRequestSchema = z.object({
  contractId: z.string().min(1),
  type: z.enum(["pos", "pre"]),
  amountCents: CentsStringSchema,
  lockDays: z.union([z.literal(90), z.literal(180), z.literal(360)]).optional(),
  expectedVersion: ExpectedVersionSchema,
});
export type CreateInvestmentRequest = z.infer<typeof CreateInvestmentRequestSchema>;

export const AddInvestmentFundsRequestSchema = z.object({
  amountCents: CentsStringSchema,
  expectedVersion: ExpectedVersionSchema,
});
export type AddInvestmentFundsRequest = z.infer<typeof AddInvestmentFundsRequestSchema>;

export const RedeemInvestmentRequestSchema = z.object({
  expectedVersion: ExpectedVersionSchema,
});
export type RedeemInvestmentRequest = z.infer<typeof RedeemInvestmentRequestSchema>;

export const PayTaxRequestSchema = z.object({
  expectedVersion: ExpectedVersionSchema,
});
export type PayTaxRequest = z.infer<typeof PayTaxRequestSchema>;
