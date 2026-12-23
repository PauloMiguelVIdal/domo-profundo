import crypto from "node:crypto";
import { Router } from "express";
import {
  AddInvestmentFundsRequestSchema,
  CloseBankContractRequestSchema,
  CreateInvestmentRequestSchema,
  OpenBankContractRequestSchema,
  PayLoanRequestSchema,
  RedeemInvestmentRequestSchema,
  TakeLoanRequestSchema,
} from "@domo/contracts";
import {
  addFundsToPosInvestment,
  closeBankContract,
  createInvestment,
  openBankContract,
  payLoanEarly,
  payLoanInstallment,
  redeemInvestment,
  takeLoan,
} from "@domo/game-engine";
import { asyncHandler, requireParam } from "../../middleware/errorHandler.js";
import type { SaveRepository } from "../../repositories/saveRepository.js";
import { serializeGameSave } from "../../serializers/gameStateSerializer.js";

export function createBankingRouter(deps: { repository: SaveRepository }): Router {
  const router = Router();

  router.post(
    "/saves/:saveId/banking/contracts",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const body = OpenBankContractRequestSchema.parse(req.body);
      const contractId = crypto.randomUUID();

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: openBankContract(current.state, {
            bankId: body.bankId,
            cardId: body.cardId,
            durationDays: body.durationDays,
            contractId,
          }),
          result: undefined,
        })
      );

      res.status(201).json({
        contractId,
        save: serializeGameSave(save),
      });
    })
  );

  router.delete(
    "/saves/:saveId/banking/contracts/:contractId",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const contractId = requireParam(req.params.contractId, "contractId");
      const queryVersion =
        typeof req.query.expectedVersion === "string"
          ? Number(req.query.expectedVersion)
          : undefined;
      const body = CloseBankContractRequestSchema.parse({
        expectedVersion: req.body?.expectedVersion ?? queryVersion,
      });

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: closeBankContract(current.state, contractId),
          result: undefined,
        })
      );

      res.json({ save: serializeGameSave(save) });
    })
  );

  router.post(
    "/saves/:saveId/banking/loans",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const body = TakeLoanRequestSchema.parse(req.body);
      const loanId = crypto.randomUUID();

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: takeLoan(current.state, {
            contractId: body.contractId,
            principalCents: BigInt(body.principalCents),
            installments: body.installments,
            loanId,
          }),
          result: undefined,
        })
      );

      res.status(201).json({
        loanId,
        save: serializeGameSave(save),
      });
    })
  );

  router.post(
    "/saves/:saveId/banking/loans/:loanId/pay-installment",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const loanId = requireParam(req.params.loanId, "loanId");
      const body = PayLoanRequestSchema.parse(req.body ?? {});

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: payLoanInstallment(current.state, loanId),
          result: undefined,
        })
      );

      res.json({ save: serializeGameSave(save) });
    })
  );

  router.post(
    "/saves/:saveId/banking/loans/:loanId/pay-early",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const loanId = requireParam(req.params.loanId, "loanId");
      const body = PayLoanRequestSchema.parse(req.body ?? {});

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: payLoanEarly(current.state, loanId),
          result: undefined,
        })
      );

      res.json({ save: serializeGameSave(save) });
    })
  );

  router.post(
    "/saves/:saveId/banking/investments",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const body = CreateInvestmentRequestSchema.parse(req.body);
      const investmentId = crypto.randomUUID();

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: createInvestment(current.state, {
            contractId: body.contractId,
            type: body.type,
            amountCents: BigInt(body.amountCents),
            ...(body.lockDays !== undefined ? { lockDays: body.lockDays } : {}),
            investmentId,
          }),
          result: undefined,
        })
      );

      res.status(201).json({
        investmentId,
        save: serializeGameSave(save),
      });
    })
  );

  router.post(
    "/saves/:saveId/banking/investments/:investmentId/add-funds",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const investmentId = requireParam(req.params.investmentId, "investmentId");
      const body = AddInvestmentFundsRequestSchema.parse(req.body);
      const newInvestmentId = crypto.randomUUID();

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: addFundsToPosInvestment(
            current.state,
            investmentId,
            BigInt(body.amountCents),
            newInvestmentId
          ),
          result: undefined,
        })
      );

      res.status(201).json({
        investmentId: newInvestmentId,
        save: serializeGameSave(save),
      });
    })
  );

  router.post(
    "/saves/:saveId/banking/investments/:investmentId/redeem",
    asyncHandler(async (req, res) => {
      const saveId = requireParam(req.params.saveId, "saveId");
      const investmentId = requireParam(req.params.investmentId, "investmentId");
      const body = RedeemInvestmentRequestSchema.parse(req.body ?? {});

      const { save } = await deps.repository.runTransaction(
        saveId,
        body.expectedVersion,
        (current) => ({
          nextState: redeemInvestment(current.state, investmentId),
          result: undefined,
        })
      );

      res.json({ save: serializeGameSave(save) });
    })
  );

  return router;
}
