import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AcceptSalesContractRequest,
  AddInvestmentFundsRequest,
  AdvanceDayRequest,
  BuyBaseBuildingRequest,
  BuyBuildingRequest,
  BuyLicenseRequest,
  CreateInvestmentRequest,
  CreateSaveRequest,
  GenerateSalesContractsRequest,
  OpenBankContractRequest,
  PayLoanRequest,
  PayTaxRequest,
  PlaceMarketOrderRequest,
  RedeemInvestmentRequest,
  SectorCode,
  SellBuildingRequest,
  StartProductionRequest,
  TakeLoanRequest,
  UpgradeCompanyTierRequest,
} from "@domo/contracts";
import { gameApi, type GameSaveDto } from "../services/gameApi";
import { useUiStore } from "../stores/uiStore";

export const gameQueryKeys = {
  health: ["health"] as const,
  defaults: ["config", "defaults"] as const,
  catalogs: ["catalogs", "summary"] as const,
  saves: (userId = "local-player") => ["saves", userId] as const,
  save: (saveId: string | null) => ["save", saveId] as const,
  marketPrices: (saveId: string | null, sector?: SectorCode) =>
    ["marketPrices", saveId, sector ?? "all"] as const,
};

function getCachedVersion(
  queryClient: ReturnType<typeof useQueryClient>,
  saveId: string
): number | undefined {
  return queryClient.getQueryData<GameSaveDto>(gameQueryKeys.save(saveId))?.version;
}

function formatMutationError(err: unknown): string {
  return err instanceof Error ? err.message : "Erro ao sincronizar com o servidor";
}

export function useBackendHealthQuery() {
  return useQuery({
    queryKey: gameQueryKeys.health,
    queryFn: () => gameApi.getHealth(),
    retry: 0,
    staleTime: 15_000,
  });
}

export function useConfigDefaultsQuery(enabled = true) {
  return useQuery({
    queryKey: gameQueryKeys.defaults,
    queryFn: () => gameApi.getConfigDefaults(),
    enabled,
    staleTime: Infinity,
  });
}

export function useCatalogSummaryQuery(enabled = true) {
  return useQuery({
    queryKey: gameQueryKeys.catalogs,
    queryFn: () => gameApi.getCatalogSummary(),
    enabled,
    staleTime: Infinity,
  });
}

export function useSavesQuery(userId = "local-player", enabled = true) {
  return useQuery({
    queryKey: gameQueryKeys.saves(userId),
    queryFn: () => gameApi.listSaves(userId),
    enabled,
  });
}

export function useGameSaveQuery(saveId: string | null, enabled = true) {
  return useQuery({
    queryKey: gameQueryKeys.save(saveId),
    queryFn: () => gameApi.getSave(saveId as string),
    enabled: enabled && Boolean(saveId),
  });
}

export function useMarketPricesQuery(
  saveId: string | null,
  sector?: SectorCode,
  enabled = true
) {
  return useQuery({
    queryKey: gameQueryKeys.marketPrices(saveId, sector),
    queryFn: () => gameApi.getMarketPrices(saveId as string, sector),
    enabled: enabled && Boolean(saveId),
  });
}

export function useCreateSaveMutation() {
  const queryClient = useQueryClient();
  const setActiveSaveId = useUiStore((s) => s.setActiveSaveId);
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (body: Partial<CreateSaveRequest> = {}) => gameApi.createSave(body),
    onSuccess: (save) => {
      queryClient.setQueryData(gameQueryKeys.save(save.id), save);
      void queryClient.invalidateQueries({ queryKey: gameQueryKeys.saves(save.userId) });
      setActiveSaveId(save.id);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function useDeleteSaveMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (saveId: string) => gameApi.deleteSave(saveId),
    onSuccess: (_res, saveId) => {
      queryClient.removeQueries({ queryKey: gameQueryKeys.save(saveId) });
      void queryClient.invalidateQueries({ queryKey: ["saves"] });
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function useAdvanceDayMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string } & AdvanceDayRequest) => {
      const { saveId, ...body } = input;
      return gameApi.advanceDay(saveId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function useBuyBaseBuildingMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string } & BuyBaseBuildingRequest) => {
      const { saveId, ...body } = input;
      return gameApi.buyBaseBuilding(saveId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function useBuyLicenseMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string } & BuyLicenseRequest) => {
      const { saveId, ...body } = input;
      return gameApi.buyLicense(saveId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function useUpgradeCompanyTierMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string } & UpgradeCompanyTierRequest) => {
      const { saveId, ...body } = input;
      return gameApi.upgradeCompanyTier(saveId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function useBuyBuildingMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string } & BuyBuildingRequest) => {
      const { saveId, ...body } = input;
      return gameApi.buyBuilding(saveId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function useSellBuildingMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string } & SellBuildingRequest) => {
      const { saveId, ...body } = input;
      return gameApi.sellBuilding(saveId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function usePlaceMarketOrderMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string } & PlaceMarketOrderRequest) => {
      const { saveId, ...body } = input;
      return gameApi.placeMarketOrder(saveId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function useStartProductionMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string } & StartProductionRequest) => {
      const { saveId, ...body } = input;
      return gameApi.startProduction(saveId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function useGenerateSalesContractsMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string } & GenerateSalesContractsRequest) => {
      const { saveId, ...body } = input;
      return gameApi.generateSalesContracts(saveId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function useAcceptSalesContractMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (
      input: { saveId: string; contractId: string } & AcceptSalesContractRequest
    ) => {
      const { saveId, contractId, ...body } = input;
      return gameApi.acceptSalesContract(saveId, contractId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function useOpenBankContractMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string } & OpenBankContractRequest) => {
      const { saveId, ...body } = input;
      return gameApi.openBankContract(saveId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function useCloseBankContractMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string; contractId: string; expectedVersion?: number }) =>
      gameApi.closeBankContract(
        input.saveId,
        input.contractId,
        input.expectedVersion ?? getCachedVersion(queryClient, input.saveId)
      ),
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function useTakeLoanMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string } & TakeLoanRequest) => {
      const { saveId, ...body } = input;
      return gameApi.takeLoan(saveId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function usePayLoanInstallmentMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string; loanId: string } & PayLoanRequest) => {
      const { saveId, loanId, ...body } = input;
      return gameApi.payLoanInstallment(saveId, loanId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function usePayLoanEarlyMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string; loanId: string } & PayLoanRequest) => {
      const { saveId, loanId, ...body } = input;
      return gameApi.payLoanEarly(saveId, loanId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function useCreateInvestmentMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string } & CreateInvestmentRequest) => {
      const { saveId, ...body } = input;
      return gameApi.createInvestment(saveId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function useAddInvestmentFundsMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (
      input: { saveId: string; investmentId: string } & AddInvestmentFundsRequest
    ) => {
      const { saveId, investmentId, ...body } = input;
      return gameApi.addInvestmentFunds(saveId, investmentId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function useRedeemInvestmentMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (
      input: { saveId: string; investmentId: string } & RedeemInvestmentRequest
    ) => {
      const { saveId, investmentId, ...body } = input;
      return gameApi.redeemInvestment(saveId, investmentId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function usePayMonthlyExpensesMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string } & PayTaxRequest) => {
      const { saveId, ...body } = input;
      return gameApi.payMonthlyExpenses(saveId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}

export function usePayAnnualTaxMutation() {
  const queryClient = useQueryClient();
  const setLastSyncError = useUiStore((s) => s.setLastSyncError);

  return useMutation({
    mutationFn: (input: { saveId: string } & PayTaxRequest) => {
      const { saveId, ...body } = input;
      return gameApi.payAnnualTax(saveId, {
        ...body,
        expectedVersion: body.expectedVersion ?? getCachedVersion(queryClient, saveId),
      });
    },
    onSuccess: (res) => {
      queryClient.setQueryData(gameQueryKeys.save(res.save.id), res.save);
      setLastSyncError(null);
    },
    onError: (err) => setLastSyncError(formatMutationError(err)),
  });
}
