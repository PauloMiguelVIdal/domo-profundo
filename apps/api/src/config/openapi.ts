import {
  CREDIT_TIERS,
  MARKET_SETTLEMENT_DAYS,
} from "@domo/contracts";

export function buildOpenApiDocument() {
  return {
    openapi: "3.1.0",
    info: {
      title: "Domo Profundo API",
      version: "0.1.0",
      description:
        "Authoritative backend API for Domo Profundo economic simulation (single-user evolutive architecture).",
    },
    paths: {
      "/health": {
        get: {
          summary: "Service health check",
          responses: {
            "200": {
              description: "Service is healthy",
            },
          },
        },
      },
      "/api/v1/config/defaults": {
        get: {
          summary: "Get official default game configuration and rules",
          responses: {
            "200": {
              description: "Default new game config, market settlement days, and credit limit multipliers",
            },
          },
        },
      },
      "/api/v1/catalogs/summary": {
        get: {
          summary: "Get summary counts of all normalized game catalogs",
          responses: {
            "200": {
              description: "Counts of products, buildings, licenses, recipes, sales formulas, storage profiles, and banks",
            },
          },
        },
      },
      "/api/v1/banking/credit-limit/preview": {
        post: {
          summary: "Preview official credit limit (0.1x–0.3x of patrimonio)",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["patrimonioCents", "tier"],
                  properties: {
                    patrimonioCents: { type: "string", pattern: "^\\d+$" },
                    tier: { type: "string", enum: [...CREDIT_TIERS] },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Calculated credit limit in integer cents" },
            "400": { description: "Validation error" },
          },
        },
      },
    },
    "x-domain-constants": {
      marketSettlementDays: MARKET_SETTLEMENT_DAYS,
    },
  };
}
