import { describe, expect, it } from "vitest";
import request from "supertest";
import {
  BANKS_CATALOG,
  BUILDINGS_BY_ID,
  COMPANY_TIERS_CATALOG,
  PRODUCTION_RECIPES_CATALOG,
  SALES_BUILDINGS_CATALOG,
  createSeededRng,
  reaisToCents,
} from "@domo/game-engine";
import { createApp } from "../app.js";

function createTestApp() {
  return createApp({
    rngFactory: (seed) => createSeededRng(seed ?? 42),
  });
}

async function buyBaseRequirements(
  app: ReturnType<typeof createApp>,
  saveId: string,
  requiredBaseBuildings: Record<string, number>
) {
  // Buy non-terrain base buildings first because they consume terrenos during construction
  const order = ["lojasG", "lojasM", "lojasP", "terrenos"] as const;
  for (const baseId of order) {
    const qty = requiredBaseBuildings[baseId] ?? 0;
    if (qty <= 0) continue;
    // Ensure enough terrenos are available for lojasP/M/G (each requires 1 terrain)
    if (baseId !== "terrenos") {
      await request(app)
        .post(`/api/v1/saves/${saveId}/base-buildings/buy`)
        .send({ baseId: "terrenos", quantity: qty });
    }
    const r = await request(app)
      .post(`/api/v1/saves/${saveId}/base-buildings/buy`)
      .send({ baseId, quantity: qty });
    expect(r.status).toBe(200);
  }
}

describe("@domo/api authoritative game saves & endpoints", () => {
  it("creates, lists, gets, and deletes a save with official defaults", async () => {
    const app = createTestApp();

    const createRes = await request(app).post("/api/v1/saves").send({
      companyName: "Domo Teste Ltda",
    });

    expect(createRes.status).toBe(201);
    expect(createRes.body.userId).toBe("local-player");
    expect(createRes.body.version).toBe(1);
    expect(createRes.body.patrimonioCents).toBe("0");
    expect(createRes.body.state.day).toBe(1);
    expect(createRes.body.state.balanceCents).toBe("10000000");
    expect(createRes.body.state.companyTierKey).toBe("empreendimento_individual");
    expect(createRes.body.state.companyName).toBe("Domo Teste Ltda");

    const saveId = createRes.body.id as string;

    const listRes = await request(app).get("/api/v1/saves");
    expect(listRes.status).toBe(200);
    expect(listRes.body.saves).toHaveLength(1);
    expect(listRes.body.saves[0].id).toBe(saveId);

    const getRes = await request(app).get(`/api/v1/saves/${saveId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.id).toBe(saveId);

    const deleteRes = await request(app).delete(`/api/v1/saves/${saveId}`);
    expect(deleteRes.status).toBe(204);

    const getAfterDelete = await request(app).get(`/api/v1/saves/${saveId}`);
    expect(getAfterDelete.status).toBe(404);
    expect(getAfterDelete.body.error).toBe("NOT_FOUND");
  });

  it("enforces optimistic locking (409) and atomic rollback on business rule errors (422)", async () => {
    const app = createTestApp();
    const createRes = await request(app).post("/api/v1/saves").send({});
    const saveId = createRes.body.id as string;

    // Buy 1 terrain: version 1 -> 2
    const buyRes = await request(app)
      .post(`/api/v1/saves/${saveId}/base-buildings/buy`)
      .send({ baseId: "terrenos", quantity: 1, expectedVersion: 1 });
    expect(buyRes.status).toBe(200);
    expect(buyRes.body.save.version).toBe(2);
    expect(buyRes.body.save.state.baseBuildings.terrenos).toBe(1);

    // Stale expectedVersion: 409 conflict and state untouched
    const staleRes = await request(app)
      .post(`/api/v1/saves/${saveId}/base-buildings/buy`)
      .send({ baseId: "terrenos", quantity: 1, expectedVersion: 1 });
    expect(staleRes.status).toBe(409);
    expect(staleRes.body.error).toBe("VERSION_CONFLICT");
    expect(staleRes.body.expectedVersion).toBe(1);
    expect(staleRes.body.actualVersion).toBe(2);

    // Business rule error (insufficient balance for 1000 terrains): 422 and version stays 2
    const failRes = await request(app)
      .post(`/api/v1/saves/${saveId}/base-buildings/buy`)
      .send({ baseId: "terrenos", quantity: 1000, expectedVersion: 2 });
    expect(failRes.status).toBe(422);
    expect(failRes.body.error).toBe("INSUFFICIENT_BALANCE");

    const checkRes = await request(app).get(`/api/v1/saves/${saveId}`);
    expect(checkRes.body.version).toBe(2);
    expect(checkRes.body.state.baseBuildings.terrenos).toBe(1);
  });

  it("handles Stage 1 day-30 monthly expenses block and payment", async () => {
    const app = createTestApp();
    const createRes = await request(app).post("/api/v1/saves").send({});
    const saveId = createRes.body.id as string;

    const buyTerrain = await request(app)
      .post(`/api/v1/saves/${saveId}/base-buildings/buy`)
      .send({ baseId: "terrenos", quantity: 1 });
    expect(buyTerrain.status).toBe(200);

    // Advance from Day 1 to Day 30
    for (let i = 0; i < 29; i++) {
      const tickRes = await request(app)
        .post(`/api/v1/saves/${saveId}/advance-day`)
        .send({ seed: 100 + i });
      expect(tickRes.status).toBe(200);
      expect(tickRes.body.advanced).toBe(true);
    }

    // Attempt Day 30 -> 31 while monthly expenses are unpaid
    const blockedRes = await request(app)
      .post(`/api/v1/saves/${saveId}/advance-day`)
      .send({ seed: 200 });
    expect(blockedRes.status).toBe(200);
    expect(blockedRes.body.advanced).toBe(false);
    expect(blockedRes.body.blockedReason).toBe("UNPAID_MONTHLY_EXPENSES");
    expect(blockedRes.body.save.state.day).toBe(30);

    // Pay monthly expenses
    const payRes = await request(app)
      .post(`/api/v1/saves/${saveId}/taxes/pay-monthly`)
      .send({});
    expect(payRes.status).toBe(200);
    expect(payRes.body.save.state.monthlyExpensesPaid).toBe(true);

    // Now Day 30 -> 31 advances
    const resumeRes = await request(app)
      .post(`/api/v1/saves/${saveId}/advance-day`)
      .send({ seed: 201 });
    expect(resumeRes.status).toBe(200);
    expect(resumeRes.body.advanced).toBe(true);
    expect(resumeRes.body.save.state.day).toBe(31);
  });

  it("executes 10-day Global Market buy and sell settlement end-to-end", async () => {
    const app = createTestApp();
    const siloDef = BUILDINGS_BY_ID.get("silo")!;

    const createRes = await request(app)
      .post("/api/v1/saves")
      .send({
        companyName: "Agro Market SA",
        config: {
          initialDay: 270,
          initialBalanceCents: reaisToCents(50_000_000).toString(),
          initialCompanyTierKey: COMPANY_TIERS_CATALOG[COMPANY_TIERS_CATALOG.length - 1]!.key,
        },
      });
    expect(createRes.status).toBe(201);
    const saveId = createRes.body.id as string;

    // Buy unlocking license + base requirements + silo
    const licRes = await request(app)
      .post(`/api/v1/saves/${saveId}/licenses/buy`)
      .send({ licenseId: siloDef.unlockingLicenseId });
    expect(licRes.status).toBe(200);

    await buyBaseRequirements(app, saveId, siloDef.requiredBaseBuildings);

    const siloRes = await request(app)
      .post(`/api/v1/saves/${saveId}/buildings/buy`)
      .send({ buildingId: "silo", quantity: 1 });
    expect(siloRes.status).toBe(200);

    const pricesRes = await request(app)
      .get(`/api/v1/saves/${saveId}/market/prices`)
      .query({ sector: "agricultura" });
    expect(pricesRes.status).toBe(200);
    const seedPrice = pricesRes.body.prices.find(
      (p: { productId: string }) => p.productId === "semente_milho"
    );
    expect(seedPrice).toBeDefined();

    // Place buy order: immediate debit, 0 stock until Day +10
    const buyOrderRes = await request(app)
      .post(`/api/v1/saves/${saveId}/market/orders`)
      .send({ productId: "semente_milho", side: "buy", quantity: 5 });
    expect(buyOrderRes.status).toBe(201);
    expect(buyOrderRes.body.save.state.inventory.semente_milho ?? 0).toBe(0);
    expect(buyOrderRes.body.save.state.marketOrders).toHaveLength(1);
    expect(buyOrderRes.body.save.state.marketOrders[0].remainingDays).toBe(10);

    // Advance 9 days -> still not delivered
    for (let i = 0; i < 9; i++) {
      const t = await request(app)
        .post(`/api/v1/saves/${saveId}/advance-day`)
        .send({ seed: 300 + i });
      expect(t.body.save.state.inventory.semente_milho ?? 0).toBe(0);
    }

    // Advance day 10 -> delivered
    const day10 = await request(app)
      .post(`/api/v1/saves/${saveId}/advance-day`)
      .send({ seed: 309 });
    expect(day10.body.events.deliveredMarketBuys).toBe(1);
    expect(day10.body.save.state.inventory.semente_milho).toBe(5);

    // Place sell order: immediate stock deduction, cash after 10 days
    const balBeforeSell = BigInt(day10.body.save.state.balanceCents);
    const sellOrderRes = await request(app)
      .post(`/api/v1/saves/${saveId}/market/orders`)
      .send({ productId: "semente_milho", side: "sell", quantity: 5 });
    expect(sellOrderRes.status).toBe(201);
    expect(sellOrderRes.body.save.state.inventory.semente_milho ?? 0).toBe(0);
    expect(BigInt(sellOrderRes.body.save.state.balanceCents)).toBe(balBeforeSell);

    for (let i = 0; i < 10; i++) {
      const t = await request(app)
        .post(`/api/v1/saves/${saveId}/advance-day`)
        .send({ seed: 400 + i });
      if (i === 9) {
        expect(t.body.events.settledMarketSells).toBe(1);
      }
    }
  });

  it("handles banking contracts, loans, early payoff, and non-retroactive pos-fixed investment tranches", async () => {
    const app = createTestApp();
    const bank = BANKS_CATALOG[0]!;
    const card = bank.cards[0]!;
    const siloDef = BUILDINGS_BY_ID.get("silo")!;

    const createRes = await request(app)
      .post("/api/v1/saves")
      .send({
        companyName: "Financas SA",
        config: {
          initialDay: 270,
          initialBalanceCents: reaisToCents(50_000_000).toString(),
          initialCompanyTierKey: COMPANY_TIERS_CATALOG[COMPANY_TIERS_CATALOG.length - 1]!.key,
        },
      });
    const saveId = createRes.body.id as string;

    // Acquire a final building so patrimonio > 0
    await request(app)
      .post(`/api/v1/saves/${saveId}/licenses/buy`)
      .send({ licenseId: siloDef.unlockingLicenseId });
    await buyBaseRequirements(app, saveId, siloDef.requiredBaseBuildings);
    const buildRes = await request(app)
      .post(`/api/v1/saves/${saveId}/buildings/buy`)
      .send({ buildingId: "silo", quantity: 1 });
    expect(buildRes.status).toBe(200);
    expect(BigInt(buildRes.body.save.patrimonioCents)).toBeGreaterThan(0n);

    // Open bank contract
    const openRes = await request(app)
      .post(`/api/v1/saves/${saveId}/banking/contracts`)
      .send({ bankId: bank.id, cardId: card.id, durationDays: 180 });
    expect(openRes.status).toBe(201);
    const contractId = openRes.body.contractId as string;
    const creditLimit = BigInt(openRes.body.save.state.bankContracts[0].creditLimitCents);
    expect(creditLimit).toBeGreaterThan(0n);

    // Take loan for full limit
    const loanRes = await request(app)
      .post(`/api/v1/saves/${saveId}/banking/loans`)
      .send({ contractId, principalCents: creditLimit.toString(), installments: 3 });
    expect(loanRes.status).toBe(201);
    const loanId = loanRes.body.loanId as string;
    expect(loanRes.body.save.state.bankContracts[0].availableLimitCents).toBe("0");

    // Pay off loan early -> restores limit
    const payEarlyRes = await request(app)
      .post(`/api/v1/saves/${saveId}/banking/loans/${loanId}/pay-early`)
      .send({});
    expect(payEarlyRes.status).toBe(200);
    expect(BigInt(payEarlyRes.body.save.state.bankContracts[0].availableLimitCents)).toBe(
      creditLimit
    );

    // Create pos-fixed investment, add funds as a new tranche, redeem immediately -> 0 yield
    const invRes = await request(app)
      .post(`/api/v1/saves/${saveId}/banking/investments`)
      .send({ contractId, type: "pos", amountCents: "100000" });
    expect(invRes.status).toBe(201);
    const firstInvId = invRes.body.investmentId as string;

    const addRes = await request(app)
      .post(`/api/v1/saves/${saveId}/banking/investments/${firstInvId}/add-funds`)
      .send({ amountCents: "200000" });
    expect(addRes.status).toBe(201);
    const secondInvId = addRes.body.investmentId as string;
    expect(secondInvId).not.toBe(firstInvId);
    expect(addRes.body.save.state.investments).toHaveLength(2);

    const balBeforeRedeem = BigInt(addRes.body.save.state.balanceCents);
    const redeemRes = await request(app)
      .post(`/api/v1/saves/${saveId}/banking/investments/${secondInvId}/redeem`)
      .send({});
    expect(redeemRes.status).toBe(200);
    expect(BigInt(redeemRes.body.save.state.balanceCents)).toBe(balBeforeRedeem + 200000n);
  });

  it("rejects production without prerequisite building and sales contract accept without stock", async () => {
    const app = createTestApp();
    const recipe = PRODUCTION_RECIPES_CATALOG[0]!;
    const salesBuilding = SALES_BUILDINGS_CATALOG[0]!;
    const salesDef = BUILDINGS_BY_ID.get(salesBuilding.buildingId)!;

    const createRes = await request(app)
      .post("/api/v1/saves")
      .send({
        companyName: "Industria Teste SA",
        config: {
          initialDay: 270,
          initialBalanceCents: reaisToCents(500_000_000).toString(),
          initialCompanyTierKey: COMPANY_TIERS_CATALOG[COMPANY_TIERS_CATALOG.length - 1]!.key,
        },
      });
    const saveId = createRes.body.id as string;

    // Starting production without owning the building -> 422
    const prodFail = await request(app)
      .post(`/api/v1/saves/${saveId}/production/start`)
      .send({ recipeId: recipe.id, batches: 1 });
    expect(prodFail.status).toBe(422);
    expect(prodFail.body.error).toBe("PREREQUISITE_REQUIRED");

    // Buy prerequisites & sales building if it has no constructionResourceBuildingIds
    if (salesDef.constructionResourceBuildingIds.length === 0) {
      await request(app)
        .post(`/api/v1/saves/${saveId}/licenses/buy`)
        .send({ licenseId: salesDef.unlockingLicenseId });
      for (const reqId of salesDef.requiredBuildingIds) {
        const reqDef = BUILDINGS_BY_ID.get(reqId);
        if (reqDef && reqDef.requiredBuildingIds.length === 0) {
          await request(app)
            .post(`/api/v1/saves/${saveId}/licenses/buy`)
            .send({ licenseId: reqDef.unlockingLicenseId });
          for (const [bId, q] of Object.entries(reqDef.requiredBaseBuildings)) {
            if (q > 0) {
              await request(app)
                .post(`/api/v1/saves/${saveId}/base-buildings/buy`)
                .send({ baseId: bId, quantity: q });
            }
          }
          await request(app)
            .post(`/api/v1/saves/${saveId}/buildings/buy`)
            .send({ buildingId: reqId, quantity: 1 });
        }
      }
      for (const [bId, q] of Object.entries(salesDef.requiredBaseBuildings)) {
        if (q > 0) {
          await request(app)
            .post(`/api/v1/saves/${saveId}/base-buildings/buy`)
            .send({ baseId: bId, quantity: q });
        }
      }
      const buySalesRes = await request(app)
        .post(`/api/v1/saves/${saveId}/buildings/buy`)
        .send({ buildingId: salesBuilding.buildingId, quantity: 1 });
      if (buySalesRes.status === 200) {
        const genRes = await request(app)
          .post(`/api/v1/saves/${saveId}/sales/contracts/generate`)
          .send({ buildingId: salesBuilding.buildingId, seed: 77 });
        expect(genRes.status).toBe(200);
        expect(genRes.body.generatedCount).toBeGreaterThan(0);

        const contractId = genRes.body.save.state.salesContracts[0].id as string;
        const acceptFail = await request(app)
          .post(`/api/v1/saves/${saveId}/sales/contracts/${contractId}/accept`)
          .send({});
        expect(acceptFail.status).toBe(422);
        expect(acceptFail.body.error).toBe("INSUFFICIENT_STOCK");
      }
    }
  });

  it("documents all Phase 4 routes in OpenAPI 3.1 JSON", async () => {
    const app = createTestApp();
    const res = await request(app).get("/api/docs/openapi.json");
    expect(res.status).toBe(200);
    expect(res.body.paths["/api/v1/saves"]).toBeDefined();
    expect(res.body.paths["/api/v1/saves/{saveId}/advance-day"]).toBeDefined();
    expect(res.body.paths["/api/v1/saves/{saveId}/market/orders"]).toBeDefined();
    expect(res.body.paths["/api/v1/saves/{saveId}/banking/contracts"]).toBeDefined();
    expect(res.body.paths["/api/v1/saves/{saveId}/taxes/pay-monthly"]).toBeDefined();
  });
});
