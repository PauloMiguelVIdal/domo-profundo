import { useContext, useEffect, useState } from "react";
import { DadosEconomyGlobalContext } from "../dadosEconomyGlobal";
import despesasImg from "../../public/outrasImagens/despesas.png";
import { Tooltip } from "react-tooltip";
import useSound from "use-sound";
import audioCoin from "../../public/sounds/cash-register-kaching-376867.mp3";
import { useHotkeys } from "react-hotkeys-hook";
import { useCentralStore } from "../stores/useCentralStore";
import {
  selectIsBackendBootstrapping,
  selectIsBackendOnline,
  selectIsOfflineMode,
  useUiStore,
} from "../stores/uiStore";
import { EDIFICIOS_FINAIS_ESTATICOS, EDIFICIOS_BASE_ESTATICOS } from "../stores/dadosEstáticos";
import { usePayMonthlyExpensesMutation } from "../hooks/useGameApi";
import { applyAuthoritativeSaveToLegacyStores } from "../lib/stateAdapter";

// ── Constantes estáticas — fora do componente ─────────────────────────────────
const SETORES_ARR = ["agricultura", "tecnologia", "comercio", "industria", "imobiliario", "energia"];
const TODAS_LOJAS = ["terrenos", "lojasP", "lojasM", "lojasG"];

// ✅ Fator econômico normalizado (com/sem acento) — evita fallback silencioso
const FATOR_ECONOMIA = {
  "recessão": 0.4,
  "recessao": 0.4,
  "declinio": 0.8,
  "declínio": 0.8,
  "estável": 1.0,
  "estavel": 1.0,
  "progressiva": 1.1,
  "aquecida": 1.25,
};
const fatorEco = (estado) => FATOR_ECONOMIA[(estado || "").toLowerCase()] ?? 1.0;

const tooltipStyle = {
  backgroundColor: "rgb(var(--text-primary))",
  color: "rgb(var(--surface-panel))",
  borderRadius: "6px",
  padding: "6px 10px",
  fontWeight: "600",
  fontSize: "14px",
};
const TooltipPadrao = ({ id }) => (
  <Tooltip id={id} style={tooltipStyle} border="1px solid rgb(var(--surface-panel))" />
);

export default function PayTexes() {
  // ── Zustand — seletores granulares ────────────────────────
  const dia = useCentralStore((s) => s.dia);
  const despesas = useCentralStore((s) => s.despesas);
  const faturamento = useCentralStore((s) => s.faturamento);
  const modal = useCentralStore((s) => s.modal);
  const modalAlert = useCentralStore((s) => s.modalAlert);
  const modalDespesas = useCentralStore((s) => s.modalDespesas);
  const modalEconomiaGlobal = useCentralStore((s) => s.modalEconomiaGlobal);
  const edificiosBase = useCentralStore((s) => s.edificiosBase);
  const edificiosFinais = useCentralStore((s) => s.edificiosFinais);
  const atualizarDados = useCentralStore((s) => s.atualizarDados);
  const atualizarLote = useCentralStore((s) => s.atualizarLote);
  const atualizarDadosProf = useCentralStore((s) => s.atualizarDadosProf);

  // ── Economy Context ───────────────────────────────────────
  const {
    economiaSetores,
    setEconomiaSetores,
    atualizarEcoSafely,
    atualizarEco,
    atualizarEcoCallback,
  } = useContext(DadosEconomyGlobalContext);

  // ── Backend autoritativo (Fase 5B) ────────────────────────
  const activeSaveId = useUiStore((s) => s.activeSaveId);
  const payMonthlyMutation = usePayMonthlyExpensesMutation();
  const isBackendOnline = useUiStore(selectIsBackendOnline);
  const isOfflineMode = useUiStore(selectIsOfflineMode);
  const isBackendBootstrapping = useUiStore(selectIsBackendBootstrapping);

  const [isNKeyDown, setIsNKeyDown] = useState(false);
  const [audioPay] = useSound(audioCoin);

  const diaPag = dia % 30 === 0;

  const realizarPag = () => {
    if (despesas.despesasPagas || payMonthlyMutation.isPending) return;
    void PagarDespesas();
  };

  // ── Hotkey S ──────────────────────────────────────────────
  useHotkeys(
    "s",
    () => {
      if (
        !despesas.diaPagarDespesas ||
        dia % 30 !== 0 ||
        despesas.despesasPagas ||
        modal.estadoModal ||
        modalAlert.estadoModal ||
        modalDespesas.estadoModal ||
        modalEconomiaGlobal.estadoModal ||
        isNKeyDown
      )
        return;
      setIsNKeyDown(true);
      realizarPag();
    },
    { keydown: true, keyup: false, enableOnTags: ["INPUT", "TEXTAREA", "SELECT"] }
  );

  useHotkeys("s", () => setIsNKeyDown(false), {
    keydown: false,
    keyup: true,
    enableOnTags: ["INPUT", "TEXTAREA", "SELECT"],
  });

  // ── Cálculo de impostos diário/mensal pré-270 (apenas modo offline) ──────
  useEffect(() => {
    if (!isOfflineMode || dia >= 270) return;

    let impostoFixoTotal = 0;
    let impostoFaturamentoMensal = 0;
    let impostoDiarioTotal = 0;
    const updates = [];

    TODAS_LOJAS.forEach((loja) => {
      const lojaBase = edificiosBase[loja];
      if (!lojaBase) return;

      const faturamentoDiario = parseFloat(lojaBase.faturamentoTotal || 0);
      const impostoFixo = (lojaBase.quantidade || 0) * (lojaBase.impostoFixo || 0);
      const impostoSobreFaturamento = faturamentoDiario * (lojaBase.impostoSobreFaturamento || 0);

      const novoArrayFatu = [...(lojaBase.arrayFatu || []), faturamentoDiario].slice(-360);
      const somaMensalFatu = novoArrayFatu.slice(-30).reduce((acc, val) => acc + val, 0);
      const impostoMensalSobreFaturamento = somaMensalFatu * (lojaBase.impostoSobreFaturamento || 0);

      updates.push([
        ["edificiosBase", loja],
        {
          ...lojaBase,
          arrayFatu: novoArrayFatu,
          somaArrayFatu: somaMensalFatu,
          valorImpostoSobreFaturamento: impostoSobreFaturamento,
          valorImpostoFixoTotal: impostoFixo,
        },
      ]);

      impostoFixoTotal += impostoFixo;
      impostoFaturamentoMensal += impostoMensalSobreFaturamento;
      impostoDiarioTotal += impostoFixo + impostoSobreFaturamento;
    });

    atualizarLote(updates);

    const impostoMensalTotal = impostoFixoTotal + impostoFaturamentoMensal;
    atualizarEco("imposto", {
      impostoFixoMensal: impostoFixoTotal,
      impostoDiário: impostoDiarioTotal,
      impostoMensal: impostoMensalTotal,
      impostoFaturamentoMensal,
      impostoSobreFaturamentoDiário: impostoDiarioTotal - impostoFixoTotal,
    });
  }, [isOfflineMode, dia]);

  // ── Zerando dados das lojas base no dia 269 (apenas modo offline) ────────
  useEffect(() => {
    if (!isOfflineMode || dia !== 269) return;
    const updates = TODAS_LOJAS.map((loja) => [
      ["edificiosBase", loja],
      {
        ...edificiosBase[loja],
        faturamentoUnitário: 0,
        faturamentoUnitárioPadrão: 0,
        impostoFixo: 0,
        impostoSobreFaturamento: 0,
      },
    ]);
    atualizarLote(updates);
  }, [isOfflineMode, dia]);

  // ── Gatilho de despesas mensais (apenas modo offline) ────────────────────
  useEffect(() => {
    if (!isOfflineMode) return;
    if (dia % 30 === 0) {
      atualizarDados("despesas", {
        ...despesas,
        diaPagarDespesas: true,
        despesasPagas: false,
        proximoPagamento: "30",
      });
    }
  }, [isOfflineMode, despesas.proximoPagamento]);

  useEffect(() => {
    if (
      dia % 30 === 0 &&
      !despesas.despesasPagas &&
      (economiaSetores.imposto?.impostoMensal ?? 0) > 0
    ) {
      atualizarDados("modalDespesas", { ...modalDespesas, estadoModal: true });
    }
  }, [dia, despesas.despesasPagas, economiaSetores.imposto?.impostoMensal]);

  // ── Contador de dias para próximo pagamento (apenas modo offline) ────────
  useEffect(() => {
    if (!isOfflineMode) return;
    const proximoDia = dia % 30 === 0 ? 0 : 30 - (dia % 30);
    atualizarDados("despesas", { ...despesas, proximoPagamento: proximoDia });
  }, [isOfflineMode, dia]);

  // ── Faturamento + impostos pós-270 (apenas modo offline) ─────────────────
  useEffect(() => {
    if (!isOfflineMode || dia < 270) return;

    let faturamentoTotalDiario = 0;
    let impostoDiarioTotal = 0;
    let impostoFaturamentoMensal = 0;
    let impostoFixoTotal = 0;

    const ehPrimeiroDiaDoMes = dia % 30 === 1;

    SETORES_ARR.forEach((setor) => {
      const edificiosEst = EDIFICIOS_FINAIS_ESTATICOS[setor]?.edificios || [];
      const edificiosDin = edificiosFinais[setor]?.edificios ?? [];

      let faturamentoTotalSetor = 0;
      let impostoFixoSetor = 0;
      let impostoFatuSetor = 0;
      let impostoDiarioSetor = 0;

      const edificiosAtualizados = edificiosDin.map((edDin, idx) => {
        const edEst = edificiosEst[idx];
        if (!edEst || (edDin.quantidade || 0) <= 0) return edDin;

        const quantidade = edDin.quantidade || 0;
        const faturamentoUnit = edEst.finanças?.faturamentoUnitário || 0;
        const impostoFixo = edEst.finanças?.impostoFixo || 0;
        const impostoSobreFatu = edEst.finanças?.impostoSobreFatu || 0;
        const qtdMinNv3 = edEst.powerUp?.nível3?.quantidadeMínima ?? Infinity;
        const qtdMinNv2 = edEst.powerUp?.nível2?.quantidadeMínima ?? Infinity;

        // ── Power-ups (RecebeMelhoraEficiencia) ──
        let acumuladorRedCusto = 0;
        let acumuladorAumFatu = 0;
        const { edificiosFinais: ef } = useCentralStore.getState();
        (edEst.RecebeMelhoraEficiencia || []).forEach((rel) => {
          for (const s of SETORES_ARR) {
            const idxRel =
              EDIFICIOS_FINAIS_ESTATICOS[s]?.edificios?.findIndex(
                (e) => e.nome === rel.nome
              ) ?? -1;
            if (idxRel !== -1) {
              const qtdRel = ef[s]?.[idxRel]?.quantidade ?? 0;
              if (qtdRel > 0) {
                const nivel =
                  quantidade >= qtdMinNv3
                    ? "nível3"
                    : quantidade >= qtdMinNv2
                    ? "nível2"
                    : "nível1";
                acumuladorRedCusto += rel.redCusto?.[nivel] || 0;
                acumuladorAumFatu += rel.aumFatu?.[nivel] || 0;
              }
              break;
            }
          }
        });

        // ── Faturamento diário com economia e power-ups ──
        const economiaSetor = economiaSetores[setor]?.economiaSetor?.estadoAtual || "estável";
        const fatorEconomico = fatorEco(economiaSetor);
        const valorFatuFinal = faturamentoUnit * (1 + acumuladorAumFatu / 100);
        const faturamentoDiario = valorFatuFinal * quantidade * fatorEconomico;

        // ── Impostos do edifício ──
        const impostoFatuFinal = impostoSobreFatu * (1 - acumuladorRedCusto / 100);
        const impostoFatuDiario = faturamentoDiario * impostoFatuFinal;

        const arrayFatu = edDin.arrayFatu || [];
        const novoArrayFatu = ehPrimeiroDiaDoMes
          ? [faturamentoDiario]
          : [...arrayFatu, faturamentoDiario].slice(-360);
        const somaMensalFatu = novoArrayFatu.slice(-30).reduce((acc, v) => acc + v, 0);
        const impostoMensalSobreFatu = somaMensalFatu * impostoFatuFinal;

        const impostoFixoDesc = impostoFixo * (1 - acumuladorRedCusto / 100);
        const impostoFixoEdificio = impostoFixoDesc * quantidade;

        // ── Acumular nos totais do setor ──
        faturamentoTotalSetor += faturamentoDiario;
        impostoFixoSetor += impostoFixoEdificio;
        impostoFatuSetor += impostoMensalSobreFatu;
        impostoDiarioSetor += impostoFatuDiario + impostoFixoEdificio;

        return {
          ...edDin,
          arrayFatu: novoArrayFatu,
          somaArrayFatu: somaMensalFatu,
          faturamentoTotal: faturamentoDiario,
          valorImpostoSobreFaturamento: impostoMensalSobreFatu,
          valorImpostoFixoTotal: impostoFixoEdificio,
          impostoMensal: impostoMensalSobreFatu + impostoFixoEdificio,
        };
      });

      atualizarDadosProf(["edificiosFinais", setor, "edificios"], edificiosAtualizados);

      faturamentoTotalDiario += faturamentoTotalSetor;
      impostoFixoTotal += impostoFixoSetor;
      impostoFaturamentoMensal += impostoFatuSetor;
      impostoDiarioTotal += impostoDiarioSetor;

      // ── Arrays históricos por setor (context) ──
      const arrayFatuSetor = economiaSetores[setor]?.economiaSetor?.ArrayFatu || [];
      const novoArrayFatuSetor = ehPrimeiroDiaDoMes
        ? [faturamentoTotalSetor]
        : [...arrayFatuSetor, faturamentoTotalSetor].slice(-360);

      const arrayFatuHistory = economiaSetores[setor]?.economiaSetor?.ArrayFatuHistory || [];
      const novoArrayFatuHistory = [...arrayFatuHistory, faturamentoTotalSetor].slice(-360);

      atualizarEcoSafely(setor, {
        ArrayFatu: novoArrayFatuSetor,
        ArrayFatuHistory: novoArrayFatuHistory,
      });
    });

    const impostoMensalTotal = impostoFixoTotal + impostoFaturamentoMensal;

    // ── Persistir faturamento no Zustand ──
    // ✅ reset mensal + slice(-360) + faturamentoMensal = soma dos últimos 30 dias
    const novoArrayFatuDiario = ehPrimeiroDiaDoMes
      ? [faturamentoTotalDiario]
      : [...(faturamento.arrayFatuDiário || []), faturamentoTotalDiario].slice(-360);

    const faturamentoMensalReal = novoArrayFatuDiario.slice(-30).reduce((a, b) => a + b, 0);

    atualizarDados("faturamento", {
      ...faturamento,
      faturamentoMensal: faturamentoMensalReal,
      faturamentoDiario: faturamentoTotalDiario,
      arrayFatuDiário: novoArrayFatuDiario,
    });

    // ── Persistir impostos no context ──
    atualizarEco("imposto", {
      impostoDiário: impostoDiarioTotal,
      impostoMensal: impostoMensalTotal,
      impostoFixoMensal: impostoFixoTotal,
      impostoFaturamentoMensal,
      impostoSobreFaturamentoDiário: impostoDiarioTotal,
      arrayImpostoDiário: [
        ...(economiaSetores.imposto?.arrayImpostoDiário || []),
        impostoDiarioTotal,
      ].slice(-360),
    });

    // ✅ CRÉDITO NO SALDO
    if (faturamentoTotalDiario > 0) {
      atualizarEcoCallback("saldo", (saldoAtual) => (saldoAtual ?? 0) + faturamentoTotalDiario);
    }
  }, [isOfflineMode, dia]);

  // ── Pagar despesas mensais ────────────────────────────────
  const PagarDespesas = async () => {
    if (despesas.despesasPagas || isBackendBootstrapping) return;

    if (isBackendOnline && activeSaveId) {
      try {
        const res = await payMonthlyMutation.mutateAsync({ saveId: activeSaveId });
        applyAuthoritativeSaveToLegacyStores(res.save, {
          updateCentralStore: (updater) => {
            useCentralStore.setState(updater);
          },
          setEconomiaSetores,
        });
        audioPay();
      } catch (err) {
        const message = err instanceof Error ? err.message : "Erro ao pagar despesas mensais.";
        atualizarDados("modalAlert", {
          estadoModal: true,
          head: "Pagamento recusado",
          content: message,
        });
      }
      return;
    }

    const impostoMensal = economiaSetores.imposto?.impostoMensal ?? 0;

    atualizarEcoCallback("saldo", (saldoAtual) => (saldoAtual ?? 0) - impostoMensal);

    atualizarDados("despesas", { ...despesas, despesasPagas: true });
    audioPay();
    if (dia === 270) atualizarEco("imposto", { impostoMensal: 0 });
  };

  const tooltipText = `
<div>
  <p>Clique aqui para pagar as despesas mensais. (S)</p>
  <p style="margin-top:4px;">Detalhes dos impostos:</p>
  <p><p/>
  <p style="margin-left:10px;font-variant-numeric:tabular-nums;">Imposto Anual Acumulado: R$ ${(economiaSetores.valorImpostoAnual || 0).toFixed(2)}</p>
  <p style="margin-left:10px;font-variant-numeric:tabular-nums;">Imposto Fixo Mensal: R$ ${(economiaSetores.imposto?.impostoFixoMensal || 0).toFixed(2)}</p>
  <p style="margin-left:10px;font-variant-numeric:tabular-nums;">Imposto sobre Faturamento: R$ ${(economiaSetores.imposto?.impostoFaturamentoMensal || 0).toFixed(2)}</p>
  <p style="margin-left:10px;font-variant-numeric:tabular-nums;">Total Mensal: R$ ${(economiaSetores.imposto?.impostoMensal || 0).toFixed(2)}</p>
</div>`;

  return (
    <div className="flex justify-center items-center bg-accent-strong w-full rounded-[10px] relative">
      <div className="flex justify-center items-center w-[50px]">
        <h2 className="text-white text-[20px] font-bold">
          {despesas.proximoPagamento}
        </h2>
      </div>
      <button
        data-tooltip-id="tooltip-despesas"
        data-tooltip-html={tooltipText}
        className="h-[50px] aspect-square rounded-[10px] flex items-center justify-center"
        style={{ backgroundColor: diaPag ? "rgb(var(--accent))" : "#ebac75ff" }}
        onClick={realizarPag}
      >
        <img className="h-[70%] aspect-square" src={despesasImg} alt="despesas" />
      </button>

      {dia % 30 === 0 && (
        <div className="absolute bottom-[-5px] right-[-5px]">
          <span className="relative flex size-3">
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                despesas.despesasPagas ? "bg-[#008000]" : "bg-state-danger"
              }`}
            />
            <span
              className={`relative inline-flex size-3 rounded-full ${
                despesas.despesasPagas ? "bg-[#008000]" : "bg-state-danger"
              }`}
            />
          </span>
        </div>
      )}
      <TooltipPadrao id="tooltip-despesas" />
    </div>
  );
}