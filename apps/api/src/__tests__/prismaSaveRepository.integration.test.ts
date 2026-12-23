import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, afterEach, describe, expect, it } from "vitest";
import request from "supertest";
import { PrismaClient } from "@prisma/client";
import {
  BANKS_CATALOG,
  BUILDINGS_BY_ID,
  COMPANY_TIERS_CATALOG,
  DomainError,
  PRODUCTION_RECIPES_CATALOG,
  SALES_BUILDINGS_CATALOG,
  appendLedger,
  buyBaseBuilding,
  closeBankContract,
  createInitialGameState,
  createInvestment,
  createSeededRng,
  openBankContract,
  payLoanEarly,
  reaisToCents,
  redeemInvestment,
  takeLoan,
} from "@domo/game-engine";
import { createApp } from "../app.js";
import { PrismaSaveRepository } from "../repositories/prismaSaveRepository.js";
import { VersionConflictError } from "../repositories/saveRepository.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
if (!process.env.DATABASE_URL) {
  const envPath = path.resolve(__dirname, "../../../../.env");
  process.loadEnvFile(envPath);
}

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL is required to run real PostgreSQL integration tests (no mocks allowed)."
  );
}

const prisma = new PrismaClient();
const repository = new PrismaSaveRepository(prisma);
const testRunUserId = `pg-integration-${crypto.randomUUID()}`;
const createdSaveIds: string[] = [];

async function buyBaseRequirements(
  app: ReturnType<typeof createApp>,
  saveId: string,
  requiredBaseBuildings: Record<string, number>
) {
  const order = ["lojasG", "lojasM", "lojasP", "terrenos"] as const;
  for (const baseId of order) {
    const qty = requiredBaseBuildings[baseId] ?? 0;
    if (qty <= 0) continue;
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

describe("PrismaSaveRepository real PostgreSQL integration", () => {
  afterEach(async () => {
    if (createdSaveIds.length > 0) {
      await prisma.gameSave.deleteMany({
        where: { id: { in: createdSaveIds.splice(0, createdSaveIds.length) } },
      });
    }
  });

  afterAll(async () => {
    await prisma.gameSave.deleteMany({
      where: { userId: testRunUserId },
    });
    await prisma.$disconnect();
  });

  it("performs CRUD and cascades delete across all child tables in PostgreSQL", async () => {
    const initial = createInitialGameState({ companyName: "PG CRUD SA" });
    const created = await repository.create({ userId: testRunUserId, state: initial });
    createdSaveIds.push(created.id);

    expect(created.version).toBe(1);
    expect(created.userId).toBe(testRunUserId);
    expect(created.state.day).toBe(1);
    expect(created.state.balanceCents).toBe(10_000_000n);
    expect(created.state.companyTierKey).toBe("empreendimento_individual");

    const found = await repository.findById(created.id);
    expect(found).not.toBeNull();
    expect(found!.id).toBe(created.id);
    expect(found!.state.companyName).toBe("PG CRUD SA");
    expect(Object.keys(found!.state.sectors)).toHaveLength(6);

    const listed = await repository.listByUser(testRunUserId);
    expect(listed).toHaveLength(1);
    expect(listed[0]?.id).toBe(created.id);

    // Populate child tables before deleting
    const marketOrderId = crypto.randomUUID();
    const prodJobId = crypto.randomUUID();
    const salesContractId = crypto.randomUUID();
    const salesJobId = crypto.randomUUID();
    const bankContractId = crypto.randomUUID();
    const bank = BANKS_CATALOG[0]!;
    const card = bank.cards[0]!;
    const recipe = PRODUCTION_RECIPES_CATALOG[0]!;
    const salesCfg = SALES_BUILDINGS_CATALOG[0]!;

    await repository.runTransaction(created.id, 1, (current) => ({
      result: undefined,
      nextState: {
        ...current.state,
        buildings: { silo: 1 },
        unlockedLicenses: ["licenca_de_base_agricola"],
        inventory: { semente_milho: 3 },
        marketOrders: [
          {
            id: marketOrderId,
            side: "buy",
            productId: "semente_milho",
            quantity: 2,
            totalCents: 123_456n,
            remainingDays: 10,
            createdAtDay: 1,
          },
        ],
        productionJobs: [
          {
            id: prodJobId,
            buildingId: recipe.buildingId,
            recipeId: recipe.id,
            batches: 1,
            remainingDays: 2,
            outputs: { semente_milho: 4 },
          },
        ],
        salesContracts: [
          {
            id: salesContractId,
            buildingId: salesCfg.buildingId,
            formulaId: salesCfg.formulaIds[0]!,
            productId: "semente_milho",
            quantity: 5,
            totalCents: 500_000n,
            durationDays: 3,
            expiresAtDay: 10,
          },
        ],
        salesJobs: [
          {
            id: salesJobId,
            contractId: salesContractId,
            buildingId: salesCfg.buildingId,
            formulaId: salesCfg.formulaIds[0]!,
            productId: "semente_milho",
            quantity: 2,
            totalCents: 200_000n,
            remainingDays: 2,
          },
        ],
        bankContracts: [
          {
            id: bankContractId,
            bankId: bank.id,
            cardId: card.id,
            creditTier: card.creditTier,
            interestTier: card.interestTier,
            investmentTier: card.investmentTier,
            creditLimitCents: 500_000n,
            availableLimitCents: 500_000n,
            startDay: 1,
            endDay: 91,
            lastLimitReviewDay: 1,
          },
        ],
        ledger: appendLedger(current.state.ledger, 1, "test_entry", -100n, 9_999_900n, "ref-1"),
      },
    }));

    const deleted = await repository.delete(created.id);
    expect(deleted).toBe(true);
    expect(await repository.findById(created.id)).toBeNull();
    expect(await repository.delete(created.id)).toBe(false);

    // Verify cascade delete in real PostgreSQL child tables
    const counts = await Promise.all([
      prisma.sectorState.count({ where: { saveId: created.id } }),
      prisma.ownedBuilding.count({ where: { saveId: created.id } }),
      prisma.ownedLicense.count({ where: { saveId: created.id } }),
      prisma.inventoryItem.count({ where: { saveId: created.id } }),
      prisma.marketOrder.count({ where: { saveId: created.id } }),
      prisma.productionJob.count({ where: { saveId: created.id } }),
      prisma.salesContract.count({ where: { saveId: created.id } }),
      prisma.salesJob.count({ where: { saveId: created.id } }),
      prisma.bankContract.count({ where: { saveId: created.id } }),
      prisma.financialLedger.count({ where: { saveId: created.id } }),
    ]);
    expect(counts.every((c) => c === 0)).toBe(true);
  });

  it("round-trips the full GameState including BigInt fields, JSON arrays, license unlockedAtDay, and ordered ledger", async () => {
    const initial = createInitialGameState({
      companyName: "RoundTrip Holding",
      initialDay: 270,
      initialBalanceCents: reaisToCents(25_000_000),
      initialCompanyTierKey: COMPANY_TIERS_CATALOG[COMPANY_TIERS_CATALOG.length - 1]!.key,
    });
    const created = await repository.create({ userId: testRunUserId, state: initial });
    createdSaveIds.push(created.id);

    const bank = BANKS_CATALOG[0]!;
    const card = bank.cards[0]!;
    const recipe = PRODUCTION_RECIPES_CATALOG[0]!;
    const salesCfg = SALES_BUILDINGS_CATALOG[0]!;
    const marketOrderId = crypto.randomUUID();
    const prodJobId = crypto.randomUUID();
    const salesContractId = crypto.randomUUID();
    const salesJobId = crypto.randomUUID();
    const bankContractId = crypto.randomUUID();
    const loanId = crypto.randomUUID();
    const invPosId = crypto.randomUUID();
    const invPreId = crypto.randomUUID();

    // Transaction 1: unlock license on day 270 and populate all entities
    const tx1 = await repository.runTransaction(created.id, 1, (current) => {
      const nextSectors = {
        ...current.state.sectors,
        agricultura: {
          economyState: "aquecida" as const,
          annualTaxRateBps: 2_100,
          accruedAnnualTaxCents: 987_654_321n,
          monthlyRevenueCents: 1_234_567_890n,
          dailyRevenueHistoryCents: [100n, 200n, 999_999_999_999n],
        },
      };

      const ledger1 = appendLedger(
        current.state.ledger,
        270,
        "entry_one",
        10_000n,
        current.state.balanceCents + 10_000n,
        "r1"
      );

      return {
        result: undefined,
        nextState: {
          ...current.state,
          stage2Converted: true,
          baseBuildings: { terrenos: 3, lojasP: 2, lojasM: 1, lojasG: 0 },
          buildings: { silo: 2 },
          unlockedLicenses: ["licenca_de_base_agricola"],
          inventory: { semente_milho: 42 },
          sectors: nextSectors,
          monthlyExpensesDueCents: 55_555n,
          monthlyExpensesPaid: false,
          annualTaxDueCents: 77_777n,
          annualTaxPaid: false,
          marketOrders: [
            {
              id: marketOrderId,
              side: "sell",
              productId: "semente_milho",
              quantity: 10,
              totalCents: 888_888n,
              remainingDays: 7,
              createdAtDay: 267,
            },
          ],
          productionJobs: [
            {
              id: prodJobId,
              buildingId: recipe.buildingId,
              recipeId: recipe.id,
              batches: 2,
              remainingDays: 4,
              outputs: { semente_milho: 8 },
            },
          ],
          salesContracts: [
            {
              id: salesContractId,
              buildingId: salesCfg.buildingId,
              formulaId: salesCfg.formulaIds[0]!,
              productId: "semente_milho",
              quantity: 12,
              totalCents: 654_321n,
              durationDays: 5,
              expiresAtDay: 275,
            },
          ],
          salesJobs: [
            {
              id: salesJobId,
              contractId: salesContractId,
              buildingId: salesCfg.buildingId,
              formulaId: salesCfg.formulaIds[0]!,
              productId: "semente_milho",
              quantity: 6,
              totalCents: 321_000n,
              remainingDays: 3,
            },
          ],
          bankContracts: [
            {
              id: bankContractId,
              bankId: bank.id,
              cardId: card.id,
              creditTier: card.creditTier,
              interestTier: card.interestTier,
              investmentTier: card.investmentTier,
              creditLimitCents: 1_000_000n,
              availableLimitCents: 700_000n,
              startDay: 270,
              endDay: 450,
              lastLimitReviewDay: 270,
            },
          ],
          loans: [
            {
              id: loanId,
              contractId: bankContractId,
              principalCents: 300_000n,
              totalWithInterestCents: 345_000n,
              remainingCents: 230_000n,
              installmentCents: 115_000n,
              totalInstallments: 3,
              currentInstallment: 2,
              nextDueDay: 300,
              startDay: 270,
              isPaid: false,
            },
          ],
          investments: [
            {
              id: invPosId,
              contractId: bankContractId,
              type: "pos",
              amountCents: 500_000n,
              monthlyRateBps: 300,
              startDay: 270,
              maturityDay: null,
              isRedeemed: false,
            },
            {
              id: invPreId,
              contractId: bankContractId,
              type: "pre",
              amountCents: 250_000n,
              monthlyRateBps: 150,
              startDay: 270,
              maturityDay: 360,
              isRedeemed: false,
            },
          ],
          ledger: ledger1,
        },
      };
    });

    expect(tx1.save.version).toBe(2);

    // Transaction 2: advance day to 271 and append two ledger entries (same millisecond ordering test)
    await repository.runTransaction(created.id, 2, (current) => {
      let ledger = appendLedger(current.state.ledger, 271, "entry_two", -500n, 100n, "r2");
      ledger = appendLedger(ledger, 271, "entry_three", 250n, 350n, "r3");
      return {
        result: undefined,
        nextState: {
          ...current.state,
          day: 271,
          ledger,
        },
      };
    });

    const reloaded = await repository.findById(created.id);
    expect(reloaded).not.toBeNull();
    expect(reloaded!.version).toBe(3);

    const s = reloaded!.state;
    expect(s.stage2Converted).toBe(true);
    expect(s.baseBuildings).toEqual({ terrenos: 3, lojasP: 2, lojasM: 1, lojasG: 0 });
    expect(s.buildings).toEqual({ silo: 2 });
    expect(s.unlockedLicenses).toEqual(["licenca_de_base_agricola"]);
    expect(s.inventory).toEqual({ semente_milho: 42 });
    expect(s.monthlyExpensesDueCents).toBe(55_555n);
    expect(s.monthlyExpensesPaid).toBe(false);
    expect(s.annualTaxDueCents).toBe(77_777n);
    expect(s.annualTaxPaid).toBe(false);
    expect(s.sectors.agricultura.economyState).toBe("aquecida");
    expect(s.sectors.agricultura.accruedAnnualTaxCents).toBe(987_654_321n);
    expect(s.sectors.agricultura.monthlyRevenueCents).toBe(1_234_567_890n);
    expect(s.sectors.agricultura.dailyRevenueHistoryCents).toEqual([
      100n,
      200n,
      999_999_999_999n,
    ]);
    expect(s.marketOrders).toHaveLength(1);
    expect(s.marketOrders[0]?.totalCents).toBe(888_888n);
    expect(s.productionJobs[0]?.outputs).toEqual({ semente_milho: 8 });
    expect(s.salesContracts[0]?.totalCents).toBe(654_321n);
    expect(s.salesJobs[0]?.totalCents).toBe(321_000n);
    expect(s.bankContracts[0]?.creditLimitCents).toBe(1_000_000n);
    expect(s.loans[0]?.remainingCents).toBe(230_000n);
    expect(s.investments).toHaveLength(2);

    // Check license unlockedAtDay stayed 270 after day 271 update
    const licRow = await prisma.ownedLicense.findUnique({
      where: {
        saveId_licenseId: { saveId: created.id, licenseId: "licenca_de_base_agricola" },
      },
    });
    expect(licRow?.unlockedAtDay).toBe(270);

    // Check deterministic ledger ordering and entryIndex monotonicity
    expect(s.ledger.map((e) => e.category)).toEqual(["entry_one", "entry_two", "entry_three"]);
    const ledgerRows = await prisma.financialLedger.findMany({
      where: { saveId: created.id },
      orderBy: { entryIndex: "asc" },
    });
    expect(ledgerRows.map((r) => r.entryIndex)).toEqual([0, 1, 2]);
  });

  it("enforces optimistic locking, concurrent transaction race safety, skipPersist, and ACID rollback", async () => {
    const initial = createInitialGameState({ companyName: "Lock Test SA" });
    const created = await repository.create({ userId: testRunUserId, state: initial });
    createdSaveIds.push(created.id);

    // skipPersist leaves version untouched
    const skipped = await repository.runTransaction(created.id, 1, (current) => ({
      nextState: { ...current.state, day: 999 },
      result: "blocked",
      skipPersist: true,
    }));
    expect(skipped.result).toBe("blocked");
    expect(skipped.save.version).toBe(1);
    expect((await repository.findById(created.id))!.version).toBe(1);

    // Throwing DomainError inside transaction rolls back cleanly
    await expect(
      repository.runTransaction(created.id, 1, (current) => ({
        nextState: buyBaseBuilding(current.state, "terrenos", 10_000),
        result: undefined,
      }))
    ).rejects.toThrow(DomainError);

    const afterRollback = await repository.findById(created.id);
    expect(afterRollback!.version).toBe(1);
    expect(afterRollback!.state.baseBuildings.terrenos).toBe(0);
    expect(afterRollback!.state.balanceCents).toBe(10_000_000n);

    // Concurrent race: two transactions expecting version 1 -> exactly one wins
    const outcomes = await Promise.allSettled([
      repository.runTransaction(created.id, 1, (current) => ({
        nextState: buyBaseBuilding(current.state, "terrenos", 1),
        result: "tx-A",
      })),
      repository.runTransaction(created.id, 1, (current) => ({
        nextState: buyBaseBuilding(current.state, "terrenos", 1),
        result: "tx-B",
      })),
    ]);

    const fulfilled = outcomes.filter((o) => o.status === "fulfilled");
    const rejected = outcomes.filter((o) => o.status === "rejected");
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    expect((rejected[0] as PromiseRejectedResult).reason).toBeInstanceOf(VersionConflictError);

    const afterRace = await repository.findById(created.id);
    expect(afterRace!.version).toBe(2);
    expect(afterRace!.state.baseBuildings.terrenos).toBe(1);

    // Explicit stale version check
    await expect(
      repository.runTransaction(created.id, 1, (current) => ({
        nextState: current.state,
        result: undefined,
      }))
    ).rejects.toBeInstanceOf(VersionConflictError);
  });

  it("closes an expired bank contract with historical paid loan and redeemed investment without FK error (P2003 regression)", async () => {
    const bank = BANKS_CATALOG[0]!;
    const card = bank.cards[0]!;
    const contractId = crypto.randomUUID();
    const loanId = crypto.randomUUID();
    const invId = crypto.randomUUID();

    const initial = createInitialGameState({
      companyName: "Bank Close SA",
      initialDay: 270,
      initialBalanceCents: reaisToCents(50_000_000),
      initialCompanyTierKey: COMPANY_TIERS_CATALOG[COMPANY_TIERS_CATALOG.length - 1]!.key,
    });
    const created = await repository.create({ userId: testRunUserId, state: initial });
    createdSaveIds.push(created.id);

    // Step 1: own a building, open bank contract, take loan, pay loan early, create & redeem investment
    const tx1 = await repository.runTransaction(created.id, 1, (current) => {
      let s = { ...current.state, buildings: { silo: 1 } };
      s = openBankContract(s, { bankId: bank.id, cardId: card.id, durationDays: 90, contractId });
      const limit = s.bankContracts[0]!.creditLimitCents;
      expect(limit).toBeGreaterThan(0n);
      s = takeLoan(s, { contractId, principalCents: limit, installments: 3, loanId });
      s = payLoanEarly(s, loanId);
      s = createInvestment(s, { contractId, type: "pos", amountCents: 100_000n, investmentId: invId });
      s = redeemInvestment(s, invId);
      return { nextState: s, result: undefined };
    });
    expect(tx1.save.version).toBe(2);
    expect(tx1.save.state.loans).toHaveLength(1);
    expect(tx1.save.state.investments).toHaveLength(1);

    // Step 2: advance past endDay (360) and close contract — must NOT fail with PostgreSQL P2003
    const tx2 = await repository.runTransaction(created.id, 2, (current) => {
      let s = { ...current.state, day: 365 };
      s = closeBankContract(s, contractId);
      return { nextState: s, result: undefined };
    });

    expect(tx2.save.version).toBe(3);
    expect(tx2.save.state.bankContracts).toHaveLength(0);
    expect(tx2.save.state.loans).toHaveLength(0);
    expect(tx2.save.state.investments).toHaveLength(0);
  });

  it("runs Express API end-to-end backed by real PrismaSaveRepository and verifies PostgreSQL rows", async () => {
    const app = createApp({
      repository,
      rngFactory: (seed) => createSeededRng(seed ?? 42),
    });

    // Stage 1: Day 1 -> buy terrain -> Day 30 blocked -> pay monthly -> Day 31
    const createRes = await request(app).post("/api/v1/saves").send({
      userId: testRunUserId,
      companyName: "HTTP PG Stage 1",
    });
    expect(createRes.status).toBe(201);
    const save1Id = createRes.body.id as string;
    createdSaveIds.push(save1Id);

    const buyTerrain = await request(app)
      .post(`/api/v1/saves/${save1Id}/base-buildings/buy`)
      .send({ baseId: "terrenos", quantity: 1, expectedVersion: 1 });
    expect(buyTerrain.status).toBe(200);
    expect(buyTerrain.body.save.version).toBe(2);

    for (let i = 0; i < 29; i++) {
      const tick = await request(app)
        .post(`/api/v1/saves/${save1Id}/advance-day`)
        .send({ seed: 100 + i });
      expect(tick.status).toBe(200);
      expect(tick.body.advanced).toBe(true);
    }

    const versionAtDay30 = (await prisma.gameSave.findUniqueOrThrow({ where: { id: save1Id } }))
      .version;

    const blocked = await request(app)
      .post(`/api/v1/saves/${save1Id}/advance-day`)
      .send({ seed: 200 });
    expect(blocked.status).toBe(200);
    expect(blocked.body.advanced).toBe(false);
    expect(blocked.body.blockedReason).toBe("UNPAID_MONTHLY_EXPENSES");

    // Blocked tick must NOT bump PostgreSQL version
    const afterBlockedDb = await prisma.gameSave.findUniqueOrThrow({ where: { id: save1Id } });
    expect(afterBlockedDb.version).toBe(versionAtDay30);
    expect(afterBlockedDb.day).toBe(30);

    const payRes = await request(app)
      .post(`/api/v1/saves/${save1Id}/taxes/pay-monthly`)
      .send({ expectedVersion: versionAtDay30 });
    expect(payRes.status).toBe(200);
    expect(payRes.body.save.state.monthlyExpensesPaid).toBe(true);

    const day31 = await request(app)
      .post(`/api/v1/saves/${save1Id}/advance-day`)
      .send({ seed: 201 });
    expect(day31.status).toBe(200);
    expect(day31.body.advanced).toBe(true);
    expect(day31.body.save.state.day).toBe(31);

    // Stage 2: silo + 10-day market buy & sell settlement persisted in PostgreSQL
    const siloDef = BUILDINGS_BY_ID.get("silo")!;
    const s2Create = await request(app)
      .post("/api/v1/saves")
      .send({
        userId: testRunUserId,
        companyName: "HTTP PG Market",
        config: {
          initialDay: 270,
          initialBalanceCents: reaisToCents(50_000_000).toString(),
          initialCompanyTierKey: COMPANY_TIERS_CATALOG[COMPANY_TIERS_CATALOG.length - 1]!.key,
        },
      });
    expect(s2Create.status).toBe(201);
    const save2Id = s2Create.body.id as string;
    createdSaveIds.push(save2Id);

    const lic = await request(app)
      .post(`/api/v1/saves/${save2Id}/licenses/buy`)
      .send({ licenseId: siloDef.unlockingLicenseId });
    expect(lic.status).toBe(200);

    await buyBaseRequirements(app, save2Id, siloDef.requiredBaseBuildings);

    const silo = await request(app)
      .post(`/api/v1/saves/${save2Id}/buildings/buy`)
      .send({ buildingId: "silo", quantity: 1 });
    expect(silo.status).toBe(200);

    const buyOrder = await request(app)
      .post(`/api/v1/saves/${save2Id}/market/orders`)
      .send({ productId: "semente_milho", side: "buy", quantity: 5 });
    expect(buyOrder.status).toBe(201);

    for (let i = 0; i < 10; i++) {
      const t = await request(app)
        .post(`/api/v1/saves/${save2Id}/advance-day`)
        .send({ seed: 300 + i });
      expect(t.status).toBe(200);
      if (i === 9) expect(t.body.events.deliveredMarketBuys).toBe(1);
    }

    const dbInvAfterBuy = await prisma.inventoryItem.findUnique({
      where: { saveId_productId: { saveId: save2Id, productId: "semente_milho" } },
    });
    expect(dbInvAfterBuy?.quantity).toBe(5);

    const sellOrder = await request(app)
      .post(`/api/v1/saves/${save2Id}/market/orders`)
      .send({ productId: "semente_milho", side: "sell", quantity: 5 });
    expect(sellOrder.status).toBe(201);

    for (let i = 0; i < 10; i++) {
      const t = await request(app)
        .post(`/api/v1/saves/${save2Id}/advance-day`)
        .send({ seed: 400 + i });
      expect(t.status).toBe(200);
      if (i === 9) expect(t.body.events.settledMarketSells).toBe(1);
    }

    const dbOrdersAfterSell = await prisma.marketOrder.count({ where: { saveId: save2Id } });
    expect(dbOrdersAfterSell).toBe(0);
    const dbInvAfterSell = await prisma.inventoryItem.count({ where: { saveId: save2Id } });
    expect(dbInvAfterSell).toBe(0);
  });
});
