import { CREDIT_TIERS, MARKET_SETTLEMENT_DAYS } from "@domo/contracts";

export function buildOpenApiDocument() {
  return {
    openapi: "3.1.0",
    info: {
      title: "Domo Profundo API",
      version: "0.2.0",
      description:
        "Authoritative backend API for Domo Profundo economic simulation (single-user evolutive architecture with optimistic locking).",
    },
    tags: [
      { name: "System" },
      { name: "Saves" },
      { name: "Tick" },
      { name: "Buildings" },
      { name: "Market" },
      { name: "Production" },
      { name: "Banking" },
      { name: "Taxes" },
    ],
    paths: {
      "/health": {
        get: {
          tags: ["System"],
          summary: "Service health check",
          responses: { "200": { description: "Service is healthy" } },
        },
      },
      "/api/v1/config/defaults": {
        get: {
          tags: ["System"],
          summary: "Get official default game configuration and rules",
          responses: { "200": { description: "Default new game config and rules" } },
        },
      },
      "/api/v1/catalogs/summary": {
        get: {
          tags: ["System"],
          summary: "Get summary counts of all normalized game catalogs",
          responses: { "200": { description: "Catalog summary counts" } },
        },
      },
      "/api/v1/banking/credit-limit/preview": {
        post: {
          tags: ["Banking"],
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
      "/api/v1/saves": {
        post: {
          tags: ["Saves"],
          summary: "Create a new game save (defaults: Day 1, R$ 100.000, Empreendimento Individual)",
          responses: { "201": { description: "Created game save" }, "400": { description: "Validation error" } },
        },
        get: {
          tags: ["Saves"],
          summary: "List game saves for a user (default: local-player)",
          responses: { "200": { description: "List of saved games" } },
        },
      },
      "/api/v1/saves/{saveId}": {
        get: {
          tags: ["Saves"],
          summary: "Get full game save state",
          responses: { "200": { description: "Game save" }, "404": { description: "Save not found" } },
        },
        delete: {
          tags: ["Saves"],
          summary: "Delete a game save",
          responses: { "204": { description: "Deleted" }, "404": { description: "Save not found" } },
        },
      },
      "/api/v1/saves/{saveId}/advance-day": {
        post: {
          tags: ["Tick"],
          summary: "Advance game simulation by 1 day using authoritative game-engine tick",
          responses: {
            "200": { description: "Tick result (advanced or blockedReason)" },
            "409": { description: "Version conflict" },
          },
        },
      },
      "/api/v1/saves/{saveId}/base-buildings/buy": {
        post: {
          tags: ["Buildings"],
          summary: "Buy Stage 1 base buildings (terrenos, lojasP, lojasM, lojasG)",
          responses: { "200": { description: "Updated save" }, "422": { description: "Business rule violation" } },
        },
      },
      "/api/v1/saves/{saveId}/licenses/buy": {
        post: {
          tags: ["Buildings"],
          summary: "Buy an unlocking license",
          responses: { "200": { description: "Updated save" }, "409": { description: "Already unlocked" } },
        },
      },
      "/api/v1/saves/{saveId}/company-tier/upgrade": {
        post: {
          tags: ["Buildings"],
          summary: "Upgrade company tier to next sequential rank",
          responses: { "200": { description: "Updated save" }, "422": { description: "Invalid progression or balance" } },
        },
      },
      "/api/v1/saves/{saveId}/buildings/buy": {
        post: {
          tags: ["Buildings"],
          summary: "Buy Stage 2 final buildings with full license, prerequisite and tier limit checks",
          responses: { "200": { description: "Updated save" }, "422": { description: "Business rule violation" } },
        },
      },
      "/api/v1/saves/{saveId}/buildings/sell": {
        post: {
          tags: ["Buildings"],
          summary: "Sell owned Stage 2 final buildings at sector liquidity ratio",
          responses: { "200": { description: "Updated save" }, "422": { description: "Insufficient owned quantity" } },
        },
      },
      "/api/v1/saves/{saveId}/market/prices": {
        get: {
          tags: ["Market"],
          summary: "Get current Global Market unit prices (optionally filtered by sector)",
          responses: { "200": { description: "Market prices list" } },
        },
      },
      "/api/v1/saves/{saveId}/market/orders": {
        post: {
          tags: ["Market"],
          summary: "Place Global Market buy or sell order (10-day settlement)",
          responses: { "201": { description: "Order created" }, "422": { description: "Insufficient balance, stock, or storage" } },
        },
      },
      "/api/v1/saves/{saveId}/production/start": {
        post: {
          tags: ["Production"],
          summary: "Start a production recipe batch job",
          responses: { "201": { description: "Production job created" }, "422": { description: "Prerequisite or stock error" } },
        },
      },
      "/api/v1/saves/{saveId}/sales/contracts/generate": {
        post: {
          tags: ["Production"],
          summary: "Generate commercial sales contracts for a sales building",
          responses: { "200": { description: "Generated contracts and updated save" } },
        },
      },
      "/api/v1/saves/{saveId}/sales/contracts/{contractId}/accept": {
        post: {
          tags: ["Production"],
          summary: "Accept a sales contract (strictly validates stock and job slots)",
          responses: { "201": { description: "Sales job created" }, "422": { description: "Insufficient stock or limit exceeded" } },
        },
      },
      "/api/v1/saves/{saveId}/banking/contracts": {
        post: {
          tags: ["Banking"],
          summary: "Open a bank contract with official 0.1x–0.3x patrimonio credit limit",
          responses: { "201": { description: "Contract created" }, "409": { description: "Already exists" } },
        },
      },
      "/api/v1/saves/{saveId}/banking/contracts/{contractId}": {
        delete: {
          tags: ["Banking"],
          summary: "Close an expired bank contract with no active loans or investments",
          responses: { "200": { description: "Updated save" }, "409": { description: "Contract active or not expired" } },
        },
      },
      "/api/v1/saves/{saveId}/banking/loans": {
        post: {
          tags: ["Banking"],
          summary: "Take a loan within available credit limit",
          responses: { "201": { description: "Loan created" }, "422": { description: "Limit exceeded" } },
        },
      },
      "/api/v1/saves/{saveId}/banking/loans/{loanId}/pay-installment": {
        post: {
          tags: ["Banking"],
          summary: "Pay a due loan installment",
          responses: { "200": { description: "Updated save" }, "422": { description: "Not due or insufficient balance" } },
        },
      },
      "/api/v1/saves/{saveId}/banking/loans/{loanId}/pay-early": {
        post: {
          tags: ["Banking"],
          summary: "Pay off a loan early and restore credit limit",
          responses: { "200": { description: "Updated save" }, "422": { description: "Insufficient balance" } },
        },
      },
      "/api/v1/saves/{saveId}/banking/investments": {
        post: {
          tags: ["Banking"],
          summary: "Create a pos-fixed or pre-fixed investment",
          responses: { "201": { description: "Investment created" }, "422": { description: "Invalid input or balance" } },
        },
      },
      "/api/v1/saves/{saveId}/banking/investments/{investmentId}/add-funds": {
        post: {
          tags: ["Banking"],
          summary: "Add funds to a pos-fixed investment as a new tranche (no retroactive interest)",
          responses: { "201": { description: "New investment tranche created" } },
        },
      },
      "/api/v1/saves/{saveId}/banking/investments/{investmentId}/redeem": {
        post: {
          tags: ["Banking"],
          summary: "Redeem an investment (10% principal penalty on early pre-fixed withdrawal)",
          responses: { "200": { description: "Updated save" }, "409": { description: "Already redeemed" } },
        },
      },
      "/api/v1/saves/{saveId}/taxes/pay-monthly": {
        post: {
          tags: ["Taxes"],
          summary: "Pay due monthly expenses and revenue taxes",
          responses: { "200": { description: "Updated save" }, "409": { description: "Already paid" } },
        },
      },
      "/api/v1/saves/{saveId}/taxes/pay-annual": {
        post: {
          tags: ["Taxes"],
          summary: "Pay due annual wealth tax across all sectors",
          responses: { "200": { description: "Updated save" }, "409": { description: "Already paid" } },
        },
      },
    },
    "x-domain-constants": {
      marketSettlementDays: MARKET_SETTLEMENT_DAYS,
    },
  };
}
