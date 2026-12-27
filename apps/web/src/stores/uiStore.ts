import { create } from "zustand";

export type BackendStatus = "checking" | "online" | "offline";

const ACTIVE_SAVE_STORAGE_KEY = "domo_active_save_id";

function readActiveSaveId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_SAVE_STORAGE_KEY);
    return raw && raw.trim().length > 0 ? raw.trim() : null;
  } catch {
    return null;
  }
}

function writeActiveSaveId(saveId: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (saveId && saveId.trim().length > 0) {
      window.localStorage.setItem(ACTIVE_SAVE_STORAGE_KEY, saveId.trim());
    } else {
      window.localStorage.removeItem(ACTIVE_SAVE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota/security errors
  }
}

export interface UiStoreState {
  activeSaveId: string | null;
  backendStatus: BackendStatus;
  lastSyncError: string | null;
  isSyncing: boolean;
  contemplationMode: boolean;
  setActiveSaveId: (saveId: string | null) => void;
  hydrateActiveSaveIdFromStorage: () => void;
  setBackendStatus: (status: BackendStatus) => void;
  setLastSyncError: (error: string | null) => void;
  setIsSyncing: (isSyncing: boolean) => void;
  setContemplationMode: (enabled: boolean) => void;
  toggleContemplationMode: () => void;
}

/**
 * Pure client-side UI store for backend synchronization metadata.
 * Never performs top-level localStorage reads (safe in Node/Vitest/SSR).
 */
export const useUiStore = create<UiStoreState>((set) => ({
  activeSaveId: null,
  backendStatus: "checking",
  lastSyncError: null,
  isSyncing: false,
  contemplationMode: false,
  setActiveSaveId: (saveId) => {
    writeActiveSaveId(saveId);
    set({ activeSaveId: saveId });
  },
  hydrateActiveSaveIdFromStorage: () => {
    const stored = readActiveSaveId();
    if (stored) {
      set({ activeSaveId: stored });
    }
  },
  setBackendStatus: (backendStatus) => set({ backendStatus }),
  setLastSyncError: (lastSyncError) => set({ lastSyncError }),
  setIsSyncing: (isSyncing) => set({ isSyncing }),
  setContemplationMode: (contemplationMode) => set({ contemplationMode }),
  toggleContemplationMode: () => set((s) => ({ contemplationMode: !s.contemplationMode })),
}));

export const selectIsOfflineMode = (s: UiStoreState): boolean =>
  s.backendStatus === "offline";

export const selectIsBackendOnline = (s: UiStoreState): boolean =>
  s.backendStatus === "online" && Boolean(s.activeSaveId);

export const selectIsBackendBootstrapping = (s: UiStoreState): boolean =>
  s.backendStatus === "checking" || (s.backendStatus === "online" && !s.activeSaveId);
