import { describe, expect, it } from "vitest";
import { calcularCustoRecursoGlobal } from "../components/cardLocalization";
import { calcularStoragePorCadeia } from "../components/GameContext";
import { EDIFICIOS_BASE_DINAMICOS } from "../stores/useCentralStore";

describe("legacy no-undef regression fixes", () => {
  it("computes resource cost for an existing building without ReferenceError", () => {
    const cost = calcularCustoRecursoGlobal("Plantação De Grãos");
    expect(Number.isFinite(cost)).toBe(true);
    expect(cost).toBeGreaterThan(0);
  });

  it("returns 0 for unknown or empty resources", () => {
    expect(calcularCustoRecursoGlobal("Inexistente")).toBe(0);
    expect(calcularCustoRecursoGlobal("")).toBe(0);
  });

  it("executes calcularStoragePorCadeia without requiring CommonJS require()", () => {
    const result = calcularStoragePorCadeia([], EDIFICIOS_BASE_DINAMICOS, {});
    expect(result).toBeDefined();
    expect(result.custoMensalCadeia).toBe(0);
  });
});
