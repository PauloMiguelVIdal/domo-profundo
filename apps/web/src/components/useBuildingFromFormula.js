import { useMemo } from "react";
import { useCentralStore } from "../stores/useCentralStore";
import { EDIFICIOS_FINAIS_ESTATICOS } from "../stores/dadosEstáticos";
import { FORMULAS_EDIFICIOS } from "./productionFormulasConfig";

/**
 * @param {any} formula
 * @param {any} [edificioConfigOverride]
 */
export function resolveFormulaBuildingConfig(formula, edificioConfigOverride = null) {
  if (edificioConfigOverride) return edificioConfigOverride;
  if (formula?.nomeEdificio) return formula;
  if (!formula?.id) return null;
  return (
    FORMULAS_EDIFICIOS.find((e) =>
      Array.isArray(e.formulas) && e.formulas.some((f) => f.id === formula.id)
    ) ?? null
  );
}

export function useBuildingFromFormula(
  formula,
  quantidadeForcada = null,
  edificioConfigOverride = null
) {
  const edificiosFinais = useCentralStore((s) => s.edificiosFinais);

  const { quantidadeAtiva, nivel, maxAcoesSimultaneas, edificio, edificioConfig } = useMemo(() => {
    const resolvedConfig = resolveFormulaBuildingConfig(formula, edificioConfigOverride);
    const nomeEdificio = resolvedConfig?.nomeEdificio;
    let quantidade = quantidadeForcada;

    if (quantidade === null || quantidade === undefined) {
      let setorEncontrado = null;
      let indexEncontrado = -1;

      if (nomeEdificio) {
        for (const setor of Object.keys(EDIFICIOS_FINAIS_ESTATICOS)) {
          const edificiosEstaticos = EDIFICIOS_FINAIS_ESTATICOS[setor]?.edificios || [];
          const idx = edificiosEstaticos.findIndex((e) => e.nome === nomeEdificio);
          if (idx !== -1) {
            setorEncontrado = setor;
            indexEncontrado = idx;
            break;
          }
        }
      }

      if (setorEncontrado !== null) {
        quantidade =
          edificiosFinais?.[setorEncontrado]?.edificios?.[indexEncontrado]?.quantidade ?? 0;
      } else {
        quantidade = 0;
      }
    }

    const edEst = nomeEdificio
      ? Object.values(EDIFICIOS_FINAIS_ESTATICOS)
          .flatMap((s) => s.edificios || [])
          .find((e) => e.nome === nomeEdificio)
      : undefined;

    const qtdMin2 = edEst?.powerUp?.nível2?.quantidadeMínima ?? Infinity;
    const qtdMin3 = edEst?.powerUp?.nível3?.quantidadeMínima ?? Infinity;

    const nivelCalculado = quantidade >= qtdMin3 ? 3 : quantidade >= qtdMin2 ? 2 : 1;

    const maxAcoes = resolvedConfig?.maxAcoesSimultaneasPorNivel?.[nivelCalculado] || 1;

    return {
      quantidadeAtiva: quantidade,
      nivel: nivelCalculado,
      maxAcoesSimultaneas: maxAcoes,
      edificio: edEst,
      edificioConfig: resolvedConfig,
    };
  }, [formula, edificiosFinais, quantidadeForcada, edificioConfigOverride]);

  return { quantidadeAtiva, nivel, maxAcoesSimultaneas, edificio, edificioConfig };
}