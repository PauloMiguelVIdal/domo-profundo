import { describe, expect, it, vi } from "vitest";
import { ApiError, createGameApiClient } from "../services/gameApi";
import {
  selectIsBackendBootstrapping,
  selectIsBackendOnline,
  selectIsOfflineMode,
  useUiStore,
} from "../stores/uiStore";

describe("gameApi client", () => {
  it("sends typed JSON requests and parses responses", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: "s1", version: 2 }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    const client = createGameApiClient({
      baseUrl: "http://localhost:3001/",
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    const res = await client.buyBaseBuilding("s1", {
      baseId: "terrenos",
      quantity: 1,
      expectedVersion: 1,
    });

    expect(res).toEqual({ id: "s1", version: 2 });
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/api/v1/saves/s1/base-buildings/buy",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseId: "terrenos",
          quantity: 1,
          expectedVersion: 1,
        }),
      }
    );
  });

  it("handles 204 No Content on deleteSave and query params on getMarketPrices", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ day: 270, globalEconomy: "estavel", prices: [] }), {
          status: 200,
        })
      );

    const client = createGameApiClient({ fetchImpl: fetchMock as unknown as typeof fetch });
    const del = await client.deleteSave("save/id");
    expect(del).toBeUndefined();
    expect(fetchMock).toHaveBeenNthCalledWith(1, "/api/v1/saves/save%2Fid", {
      method: "DELETE",
      headers: {},
    });

    await client.getMarketPrices("s1", "agricultura");
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/api/v1/saves/s1/market/prices?sector=agricultura",
      { method: "GET", headers: {} }
    );
  });

  it("throws typed ApiError on 409 VERSION_CONFLICT and 422 business errors", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: "VERSION_CONFLICT",
            message: "Version conflict",
            expectedVersion: 1,
            actualVersion: 2,
          }),
          { status: 409 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: "INSUFFICIENT_BALANCE",
            message: "Insufficient balance",
          }),
          { status: 422 }
        )
      );

    const client = createGameApiClient({ fetchImpl: fetchMock as unknown as typeof fetch });

    await expect(
      client.buyBaseBuilding("s1", { baseId: "terrenos", quantity: 1, expectedVersion: 1 })
    ).rejects.toMatchObject({
      name: "ApiError",
      status: 409,
      code: "VERSION_CONFLICT",
      expectedVersion: 1,
      actualVersion: 2,
    });

    try {
      await client.buyBaseBuilding("s1", { baseId: "terrenos", quantity: 999 });
      expect.unreachable("Should have thrown ApiError");
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).status).toBe(422);
      expect((err as ApiError).code).toBe("INSUFFICIENT_BALANCE");
    }
  });
});

describe("useUiStore (Node/SSR safe)", () => {
  it("transitions client UI sync state without top-level localStorage access", () => {
    useUiStore.getState().hydrateActiveSaveIdFromStorage();
    useUiStore.getState().setBackendStatus("online");
    useUiStore.getState().setActiveSaveId("save-abc");
    useUiStore.getState().setLastSyncError("Falha temporária");
    useUiStore.getState().setIsSyncing(true);

    const snap = useUiStore.getState();
    expect(snap.backendStatus).toBe("online");
    expect(snap.activeSaveId).toBe("save-abc");
    expect(snap.lastSyncError).toBe("Falha temporária");
    expect(snap.isSyncing).toBe(true);

    useUiStore.getState().setActiveSaveId(null);
    useUiStore.getState().setLastSyncError(null);
    useUiStore.getState().setIsSyncing(false);
    expect(useUiStore.getState().activeSaveId).toBeNull();
  });

  it("guards boot checking window with pure status selectors", () => {
    useUiStore.setState({ backendStatus: "checking", activeSaveId: null });
    expect(selectIsOfflineMode(useUiStore.getState())).toBe(false);
    expect(selectIsBackendOnline(useUiStore.getState())).toBe(false);
    expect(selectIsBackendBootstrapping(useUiStore.getState())).toBe(true);

    useUiStore.setState({ backendStatus: "online", activeSaveId: null });
    expect(selectIsOfflineMode(useUiStore.getState())).toBe(false);
    expect(selectIsBackendOnline(useUiStore.getState())).toBe(false);
    expect(selectIsBackendBootstrapping(useUiStore.getState())).toBe(true);

    useUiStore.setState({ backendStatus: "online", activeSaveId: "save-1" });
    expect(selectIsOfflineMode(useUiStore.getState())).toBe(false);
    expect(selectIsBackendOnline(useUiStore.getState())).toBe(true);
    expect(selectIsBackendBootstrapping(useUiStore.getState())).toBe(false);

    useUiStore.setState({ backendStatus: "offline", activeSaveId: null });
    expect(selectIsOfflineMode(useUiStore.getState())).toBe(true);
    expect(selectIsBackendOnline(useUiStore.getState())).toBe(false);
    expect(selectIsBackendBootstrapping(useUiStore.getState())).toBe(false);
  });
});
