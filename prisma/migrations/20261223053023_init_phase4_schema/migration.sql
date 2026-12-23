-- CreateTable
CREATE TABLE "GameSave" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL DEFAULT 'local-player',
    "companyName" TEXT NOT NULL,
    "day" INTEGER NOT NULL DEFAULT 1,
    "balanceCents" BIGINT NOT NULL DEFAULT 10000000,
    "companyTierKey" TEXT NOT NULL DEFAULT 'empreendimento_individual',
    "globalEconomyState" TEXT NOT NULL DEFAULT 'estavel',
    "isBankrupt" BOOLEAN NOT NULL DEFAULT false,
    "stage2Converted" BOOLEAN NOT NULL DEFAULT false,
    "baseTerrains" INTEGER NOT NULL DEFAULT 0,
    "baseLojasP" INTEGER NOT NULL DEFAULT 0,
    "baseLojasM" INTEGER NOT NULL DEFAULT 0,
    "baseLojasG" INTEGER NOT NULL DEFAULT 0,
    "monthlyExpensesDueCents" BIGINT NOT NULL DEFAULT 0,
    "monthlyExpensesPaid" BOOLEAN NOT NULL DEFAULT true,
    "annualTaxDueCents" BIGINT NOT NULL DEFAULT 0,
    "annualTaxPaid" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GameSave_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SectorState" (
    "id" TEXT NOT NULL,
    "saveId" TEXT NOT NULL,
    "sectorCode" TEXT NOT NULL,
    "economyState" TEXT NOT NULL DEFAULT 'estavel',
    "annualTaxRateBps" INTEGER NOT NULL DEFAULT 2000,
    "accruedAnnualTaxCents" BIGINT NOT NULL DEFAULT 0,
    "monthlyRevenueCents" BIGINT NOT NULL DEFAULT 0,
    "dailyRevenueHistoryJson" TEXT NOT NULL DEFAULT '[]',

    CONSTRAINT "SectorState_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OwnedBuilding" (
    "id" TEXT NOT NULL,
    "saveId" TEXT NOT NULL,
    "buildingId" TEXT NOT NULL,
    "sectorCode" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "gridQ" INTEGER,
    "gridR" INTEGER,

    CONSTRAINT "OwnedBuilding_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OwnedLicense" (
    "id" TEXT NOT NULL,
    "saveId" TEXT NOT NULL,
    "licenseId" TEXT NOT NULL,
    "unlockedAtDay" INTEGER NOT NULL,

    CONSTRAINT "OwnedLicense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InventoryItem" (
    "id" TEXT NOT NULL,
    "saveId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "InventoryItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketOrder" (
    "id" TEXT NOT NULL,
    "saveId" TEXT NOT NULL,
    "side" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "totalCents" BIGINT NOT NULL,
    "remainingDays" INTEGER NOT NULL DEFAULT 10,
    "createdAtDay" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MarketOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductionJob" (
    "id" TEXT NOT NULL,
    "saveId" TEXT NOT NULL,
    "buildingId" TEXT NOT NULL,
    "recipeId" TEXT NOT NULL,
    "batches" INTEGER NOT NULL,
    "remainingDays" INTEGER NOT NULL,
    "outputsJson" TEXT NOT NULL,

    CONSTRAINT "ProductionJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SalesContract" (
    "id" TEXT NOT NULL,
    "saveId" TEXT NOT NULL,
    "buildingId" TEXT NOT NULL,
    "formulaId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "totalCents" BIGINT NOT NULL,
    "durationDays" INTEGER NOT NULL,
    "expiresAtDay" INTEGER NOT NULL,

    CONSTRAINT "SalesContract_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SalesJob" (
    "id" TEXT NOT NULL,
    "saveId" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "buildingId" TEXT NOT NULL,
    "formulaId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "totalCents" BIGINT NOT NULL,
    "remainingDays" INTEGER NOT NULL,

    CONSTRAINT "SalesJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BankContract" (
    "id" TEXT NOT NULL,
    "saveId" TEXT NOT NULL,
    "bankId" TEXT NOT NULL,
    "cardId" TEXT NOT NULL,
    "creditTier" TEXT NOT NULL,
    "interestTier" TEXT NOT NULL,
    "investmentTier" TEXT NOT NULL,
    "creditLimitCents" BIGINT NOT NULL DEFAULT 0,
    "availableLimitCents" BIGINT NOT NULL DEFAULT 0,
    "startDay" INTEGER NOT NULL,
    "endDay" INTEGER NOT NULL,
    "lastLimitReviewDay" INTEGER NOT NULL,

    CONSTRAINT "BankContract_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Loan" (
    "id" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "principalCents" BIGINT NOT NULL,
    "totalWithInterestCents" BIGINT NOT NULL,
    "remainingCents" BIGINT NOT NULL,
    "installmentCents" BIGINT NOT NULL,
    "totalInstallments" INTEGER NOT NULL,
    "currentInstallment" INTEGER NOT NULL DEFAULT 1,
    "nextDueDay" INTEGER NOT NULL,
    "startDay" INTEGER NOT NULL,
    "isPaid" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Loan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Investment" (
    "id" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "amountCents" BIGINT NOT NULL,
    "monthlyRateBps" INTEGER NOT NULL,
    "startDay" INTEGER NOT NULL,
    "maturityDay" INTEGER,
    "isRedeemed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Investment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FinancialLedger" (
    "id" TEXT NOT NULL,
    "saveId" TEXT NOT NULL,
    "day" INTEGER NOT NULL,
    "entryIndex" INTEGER NOT NULL DEFAULT 0,
    "category" TEXT NOT NULL,
    "amountCents" BIGINT NOT NULL,
    "balanceAfterCents" BIGINT NOT NULL,
    "referenceId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FinancialLedger_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GameSave_userId_idx" ON "GameSave"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "SectorState_saveId_sectorCode_key" ON "SectorState"("saveId", "sectorCode");

-- CreateIndex
CREATE INDEX "OwnedBuilding_saveId_sectorCode_idx" ON "OwnedBuilding"("saveId", "sectorCode");

-- CreateIndex
CREATE UNIQUE INDEX "OwnedBuilding_saveId_buildingId_key" ON "OwnedBuilding"("saveId", "buildingId");

-- CreateIndex
CREATE UNIQUE INDEX "OwnedLicense_saveId_licenseId_key" ON "OwnedLicense"("saveId", "licenseId");

-- CreateIndex
CREATE UNIQUE INDEX "InventoryItem_saveId_productId_key" ON "InventoryItem"("saveId", "productId");

-- CreateIndex
CREATE INDEX "MarketOrder_saveId_remainingDays_idx" ON "MarketOrder"("saveId", "remainingDays");

-- CreateIndex
CREATE INDEX "ProductionJob_saveId_idx" ON "ProductionJob"("saveId");

-- CreateIndex
CREATE INDEX "SalesContract_saveId_buildingId_idx" ON "SalesContract"("saveId", "buildingId");

-- CreateIndex
CREATE INDEX "SalesJob_saveId_idx" ON "SalesJob"("saveId");

-- CreateIndex
CREATE INDEX "BankContract_saveId_idx" ON "BankContract"("saveId");

-- CreateIndex
CREATE INDEX "Loan_contractId_isPaid_idx" ON "Loan"("contractId", "isPaid");

-- CreateIndex
CREATE INDEX "Investment_contractId_isRedeemed_idx" ON "Investment"("contractId", "isRedeemed");

-- CreateIndex
CREATE INDEX "FinancialLedger_saveId_day_idx" ON "FinancialLedger"("saveId", "day");

-- CreateIndex
CREATE INDEX "FinancialLedger_saveId_entryIndex_idx" ON "FinancialLedger"("saveId", "entryIndex");

-- AddForeignKey
ALTER TABLE "SectorState" ADD CONSTRAINT "SectorState_saveId_fkey" FOREIGN KEY ("saveId") REFERENCES "GameSave"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnedBuilding" ADD CONSTRAINT "OwnedBuilding_saveId_fkey" FOREIGN KEY ("saveId") REFERENCES "GameSave"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnedLicense" ADD CONSTRAINT "OwnedLicense_saveId_fkey" FOREIGN KEY ("saveId") REFERENCES "GameSave"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryItem" ADD CONSTRAINT "InventoryItem_saveId_fkey" FOREIGN KEY ("saveId") REFERENCES "GameSave"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketOrder" ADD CONSTRAINT "MarketOrder_saveId_fkey" FOREIGN KEY ("saveId") REFERENCES "GameSave"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductionJob" ADD CONSTRAINT "ProductionJob_saveId_fkey" FOREIGN KEY ("saveId") REFERENCES "GameSave"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalesContract" ADD CONSTRAINT "SalesContract_saveId_fkey" FOREIGN KEY ("saveId") REFERENCES "GameSave"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalesJob" ADD CONSTRAINT "SalesJob_saveId_fkey" FOREIGN KEY ("saveId") REFERENCES "GameSave"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BankContract" ADD CONSTRAINT "BankContract_saveId_fkey" FOREIGN KEY ("saveId") REFERENCES "GameSave"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Loan" ADD CONSTRAINT "Loan_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "BankContract"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Investment" ADD CONSTRAINT "Investment_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "BankContract"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FinancialLedger" ADD CONSTRAINT "FinancialLedger_saveId_fkey" FOREIGN KEY ("saveId") REFERENCES "GameSave"("id") ON DELETE CASCADE ON UPDATE CASCADE;
