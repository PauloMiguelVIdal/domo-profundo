import type { StorageCategory } from "@domo/contracts";

export const STORAGE_CATEGORY_COSTS_CENTS: Readonly<Record<StorageCategory, string>> = Object.freeze({
  "agricolas_secos": "1000",
  "biomassa_organicos": "1000",
  "minerios": "800",
  "pereciveis": "2800",
  "componentes_industriais": "1500",
  "componentes_eletronicos": "2200",
  "quimicos": "1800",
  "fluidos": "1200",
  "veiculos": "3200",
  "aeronaves": "4500",
  "bens_de_alto_valor": "2500",
  "produtos_manufaturados": "1200",
  "produtos_digitais": "500",
  "materiais_sensiveis": "3800",
  "energia": "1000",
  "animais": "1400"
});
