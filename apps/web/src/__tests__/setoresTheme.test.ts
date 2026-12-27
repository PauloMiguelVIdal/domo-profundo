import { describe, expect, it } from "vitest";
import {
  SETOR_IDS,
  SETOR_PALETA,
  SETORES_LISTA,
  getSetorPaleta,
} from "../theme/setores";

const HEX_6_RE = /^#[0-9A-F]{6}$/;

describe("theme/setores", () => {
  it("exposes all 6 official sectors in SETOR_IDS, SETOR_PALETA and SETORES_LISTA", () => {
    expect(SETOR_IDS).toEqual([
      "agricultura",
      "tecnologia",
      "industria",
      "comercio",
      "imobiliario",
      "energia",
    ]);
    expect(Object.keys(SETOR_PALETA)).toEqual(SETOR_IDS);
    expect(SETORES_LISTA).toHaveLength(6);
    expect(SETORES_LISTA.map((s) => s.id)).toEqual(SETOR_IDS);
  });

  it("uses clean 6-digit uppercase hex codes without whitespace", () => {
    for (const setor of SETORES_LISTA) {
      expect(setor.cor1).toMatch(HEX_6_RE);
      expect(setor.cor2).toMatch(HEX_6_RE);
      expect(setor.cor3).toMatch(HEX_6_RE);
      expect(setor.cor4).toMatch(HEX_6_RE);
    }
  });

  it("preserves the canonical agricultura.cor2 value (#1A5E2A)", () => {
    expect(SETOR_PALETA.agricultura.cor2).toBe("#1A5E2A");
  });

  it("resolves known sectors and falls back cleanly for unknown values", () => {
    expect(getSetorPaleta("comercio")).toBe(SETOR_PALETA.comercio);
    expect(getSetorPaleta("desconhecido")).toBe(SETOR_PALETA.industria);
    expect(getSetorPaleta(null, "agricultura")).toBe(SETOR_PALETA.agricultura);
    expect(getSetorPaleta(undefined, "energia")).toBe(SETOR_PALETA.energia);
  });
});
