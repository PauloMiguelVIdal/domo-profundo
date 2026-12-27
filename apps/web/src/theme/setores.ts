export type SetorId =
  | "agricultura"
  | "tecnologia"
  | "industria"
  | "comercio"
  | "imobiliario"
  | "energia";

export interface SetorPaleta {
  readonly id: SetorId;
  readonly label: string;
  readonly cor1: string;
  readonly cor2: string;
  readonly cor3: string;
  readonly cor4: string;
}

export const SETOR_IDS: readonly SetorId[] = [
  "agricultura",
  "tecnologia",
  "industria",
  "comercio",
  "imobiliario",
  "energia",
] as const;

/**
 * Paleta oficial dos 6 setores produtivos (docs/design/DESIGN_SYSTEM.md §2.2).
 * Mantida em #RRGGBB limpo (6 dígitos, sem espaços) para suportar tanto estilos
 * diretos quanto concatenação de canal alpha (${cor}88) e Canvas 2D.
 */
export const SETOR_PALETA: Readonly<Record<SetorId, SetorPaleta>> = {
  agricultura: {
    id: "agricultura",
    label: "Agricultura",
    cor1: "#003816",
    cor2: "#1A5E2A",
    cor3: "#0C9123",
    cor4: "#4CAF50",
  },
  tecnologia: {
    id: "tecnologia",
    label: "Tecnologia",
    cor1: "#A64B00",
    cor2: "#D45A00",
    cor3: "#FF6F00",
    cor4: "#FF8C42",
  },
  industria: {
    id: "industria",
    label: "Indústria",
    cor1: "#1A1A1A",
    cor2: "#4D4D4D",
    cor3: "#808080",
    cor4: "#B3B3B3",
  },
  comercio: {
    id: "comercio",
    label: "Comércio",
    cor1: "#660000",
    cor2: "#A31919",
    cor3: "#E60000",
    cor4: "#FF4D4D",
  },
  imobiliario: {
    id: "imobiliario",
    label: "Imobiliário",
    cor1: "#000066",
    cor2: "#1A1A8C",
    cor3: "#3333CC",
    cor4: "#6666FF",
  },
  energia: {
    id: "energia",
    label: "Energia",
    cor1: "#665200",
    cor2: "#A37F19",
    cor3: "#E6B800",
    cor4: "#FFD966",
  },
};

export const SETORES_LISTA: readonly SetorPaleta[] = SETOR_IDS.map(
  (id) => SETOR_PALETA[id]
);

export function getSetorPaleta(
  setor: string | null | undefined,
  fallback: SetorId = "industria"
): SetorPaleta {
  if (setor && setor in SETOR_PALETA) {
    return SETOR_PALETA[setor as SetorId];
  }
  return SETOR_PALETA[fallback];
}
