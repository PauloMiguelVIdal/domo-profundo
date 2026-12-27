import React, { useContext, useEffect, useRef } from "react";
import { DadosEconomyGlobalContext } from "../dadosEconomyGlobal";
import {
  useBackendHealthQuery,
  useCreateSaveMutation,
  useGameSaveQuery,
  useSavesQuery,
} from "../hooks/useGameApi";
import { applyAuthoritativeSaveToLegacyStores } from "../lib/stateAdapter";
import { useCentralStore } from "../stores/useCentralStore";
import { useUiStore } from "../stores/uiStore";

/**
 * Connects the authoritative Express + PostgreSQL backend to the existing
 * frontend stores using TanStack Query. Renders a discreet sync status pill
 * in the bottom-left corner without disrupting existing layouts.
 */
export function BackendSyncBridge() {
  const { setEconomiaSetores } = useContext(DadosEconomyGlobalContext);

  const activeSaveId = useUiStore((s) => s.activeSaveId);
  const backendStatus = useUiStore((s) => s.backendStatus);
  const lastSyncError = useUiStore((s) => s.lastSyncError);
  const setActiveSaveId = useUiStore((s) => s.setActiveSaveId);
  const hydrateActiveSaveIdFromStorage = useUiStore((s) => s.hydrateActiveSaveIdFromStorage);
  const setBackendStatus = useUiStore((s) => s.setBackendStatus);
  const setIsSyncing = useUiStore((s) => s.setIsSyncing);

  const autoCreatingRef = useRef(false);
  const lastHydratedVersionRef = useRef<string | null>(null);

  useEffect(() => {
    hydrateActiveSaveIdFromStorage();
  }, [hydrateActiveSaveIdFromStorage]);

  const healthQuery = useBackendHealthQuery();
  const isOnline = healthQuery.isSuccess;

  useEffect(() => {
    if (healthQuery.isLoading) {
      setBackendStatus("checking");
    } else if (healthQuery.isSuccess) {
      setBackendStatus("online");
    } else {
      setBackendStatus("offline");
    }
  }, [healthQuery.isLoading, healthQuery.isSuccess, setBackendStatus]);

  const savesQuery = useSavesQuery("local-player", isOnline);
  const createSaveMutation = useCreateSaveMutation();

  // Select an existing save or bootstrap a default one when the DB is empty
  useEffect(() => {
    if (!isOnline || !savesQuery.isSuccess) return;
    const list = savesQuery.data.saves;

    if (activeSaveId && list.some((s) => s.id === activeSaveId)) {
      return;
    }

    if (list.length > 0 && list[0]) {
      setActiveSaveId(list[0].id);
      return;
    }

    if (!autoCreatingRef.current && !createSaveMutation.isPending) {
      autoCreatingRef.current = true;
      createSaveMutation.mutate(
        { companyName: "Nova Empresa" },
        {
          onSettled: () => {
            autoCreatingRef.current = false;
          },
        }
      );
    }
  }, [isOnline, savesQuery.isSuccess, savesQuery.data, activeSaveId, setActiveSaveId, createSaveMutation]);

  const saveQuery = useGameSaveQuery(activeSaveId, isOnline);

  useEffect(() => {
    setIsSyncing(saveQuery.isFetching || createSaveMutation.isPending);
  }, [saveQuery.isFetching, createSaveMutation.isPending, setIsSyncing]);

  // Hydrate legacy stores whenever a newer authoritative save version arrives
  useEffect(() => {
    const save = saveQuery.data;
    if (!save) return;
    const token = `${save.id}:${save.version}`;
    if (lastHydratedVersionRef.current === token) return;
    lastHydratedVersionRef.current = token;

    applyAuthoritativeSaveToLegacyStores(save, {
      updateCentralStore: (updater) => {
        useCentralStore.setState(updater);
      },
      setEconomiaSetores,
    });
  }, [saveQuery.data, setEconomiaSetores]);

  const handleRefresh = () => {
    lastHydratedVersionRef.current = null;
    void healthQuery.refetch();
    if (isOnline) {
      void saveQuery.refetch();
    }
  };

  const handleNewSave = () => {
    if (!isOnline || createSaveMutation.isPending) return;
    lastHydratedVersionRef.current = null;
    createSaveMutation.mutate({ companyName: "Nova Empresa" });
  };

  const statusColor =
    backendStatus === "online"
      ? "bg-emerald-500"
      : backendStatus === "offline"
        ? "bg-amber-500"
        : "bg-slate-400";

  const statusLabel =
    backendStatus === "online"
      ? saveQuery.data
        ? `API v${saveQuery.data.version}`
        : "API online"
      : backendStatus === "offline"
        ? "Modo Local (API offline)"
        : "Conectando API...";

  return (
    <div
      className="fixed bottom-2 left-2 z-topbar flex items-center gap-2 rounded-lg border border-purple-400/30 bg-[#1a0538]/90 px-2.5 py-1 text-[11px] text-white shadow-lg backdrop-blur-md"
      title={lastSyncError ?? statusLabel}
    >
      <span className={`inline-block h-2 w-2 rounded-full ${statusColor}`} />
      <span className="font-medium">{statusLabel}</span>
      {lastSyncError && (
        <span className="max-w-[160px] truncate text-rose-300" title={lastSyncError}>
          {lastSyncError}
        </span>
      )}
      <button
        type="button"
        onClick={handleRefresh}
        className="rounded bg-purple-700/70 px-1.5 py-0.5 text-[10px] hover:bg-purple-600 transition-colors"
      >
        Sync
      </button>
      {backendStatus === "online" && (
        <button
          type="button"
          onClick={handleNewSave}
          disabled={createSaveMutation.isPending}
          className="rounded bg-orange-600/80 px-1.5 py-0.5 text-[10px] hover:bg-orange-500 disabled:opacity-50 transition-colors"
        >
          Novo Jogo
        </button>
      )}
    </div>
  );
}
