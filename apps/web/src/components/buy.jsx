import React, { useContext, useState, useCallback, useMemo } from "react";
import terrenoImg from "../../public/outrasImagens/terreno.png";
import LojaPImg from "../../public/outrasImagens/lojaP.png";
import LojaMImg from "../../public/outrasImagens/lojaM.png";
import LojaGImg from "../../public/outrasImagens/lojaG.png";
import DolarImg from "../../public/outrasImagens/simbolo-do-dolar.png";
import porcem from "../../public/outrasImagens/simbolo-de-porcentagem.png";
import mais from "../../public/outrasImagens/botao-de-simbolo-de-mais.png";
import menos from "../../public/outrasImagens/simbolo-de-menos.png";
import { Statistic } from "./statistic";
import SidebarCard from "./SidebarCards";
import { DadosEconomyGlobalContext } from "../dadosEconomyGlobal";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
import useSound from "use-sound";
import constructorAudio from "../../public/sounds/constructAudio.mp3";
import alertAudio from "../../public/sounds/alertAudio.mp3";
import payTerrain from "../../public/sounds/payTerrainAudio.mp3";
import qtdAudio from "../../public/sounds/qtdAudio.mp3";
import { useHotkeys } from "react-hotkeys-hook";
import martelo from "../../public/outrasImagens/martelo.png";
import LoanCarousel from "./LoanCarousel";
import { SideInformations } from "./SideInformations";
import { EDIFICIOS_BASE_ESTATICOS } from "../stores/dadosEstáticos";
import { useCentralStore, EDIFICIOS_BASE_DINAMICOS } from "../stores/useCentralStore";
import { useUiStore } from "../stores/uiStore";
import { useBuyBaseBuildingMutation } from "../hooks/useGameApi";
import { applyAuthoritativeSaveToLegacyStores } from "../lib/stateAdapter";

// ─── Dados estáticos dos imóveis base — nunca mudam ──────────────────────────
const T_PRECO  = EDIFICIOS_BASE_DINAMICOS.terrenos.preçoConstrução; // 40000
const P_PRECO  = EDIFICIOS_BASE_DINAMICOS.lojasP.preçoConstrução;   // 50000
const M_PRECO  = EDIFICIOS_BASE_DINAMICOS.lojasM.preçoConstrução;   // 100000
const G_PRECO  = EDIFICIOS_BASE_DINAMICOS.lojasG.preçoConstrução;   // 240000
const P_NEC_T  = EDIFICIOS_BASE_ESTATICOS.lojasP.quantidadeNecTerreno; // 1
const M_NEC_T  = EDIFICIOS_BASE_ESTATICOS.lojasM.quantidadeNecTerreno; // 2
const G_NEC_T  = EDIFICIOS_BASE_ESTATICOS.lojasG.quantidadeNecTerreno; // 3

const tooltipStyle = {
  backgroundColor: "#FFFFFF",
  color: "#350973",
  borderRadius: "6px",
  padding: "6px 10px",
  fontWeight: "600",
  fontSize: "14px",
};

const TooltipPadrao = ({ id }) => (
  <Tooltip id={id} style={tooltipStyle} border="1px solid #350973" />
);

const formatarNumero = (num) => {
  if (!num || isNaN(num)) return "0";
  if (num >= 1e12) return (num / 1e12).toFixed(1).replace(".0", "") + "T";
  if (num >= 1e9)  return (num / 1e9).toFixed(1).replace(".0", "") + "B";
  if (num >= 1e6)  return (num / 1e6).toFixed(1).replace(".0", "") + "M";
  if (num >= 1e3)  return (num / 1e3).toFixed(1).replace(".0", "") + "K";
  return num.toString();
};

export function getBotaoCompraStyle({ podeComprar }) {
  return {
    backgroundColor: podeComprar ? "#F27405" : "#ebac75ff",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "0.2s",
    opacity: podeComprar ? 1 : 0.7,
  };
}

function SeletorQuantidade({ quantidade, onDiminuir, onAumentar, prefixoTooltip }) {
  return (
    <div className="flex items-center mt-1">
      <div
        data-tooltip-id={prefixoTooltip ? `${prefixoTooltip}-diminuir` : undefined}
        data-tooltip-html={prefixoTooltip ? "Diminuir quantidade" : undefined}
      >
        <button
          type="button"
          onClick={onDiminuir}
          className="bg-[#6411D9] hover:bg-[#834EDB] w-6 h-6 sm:w-7 sm:h-7 rounded sm:rounded-[5px] flex items-center justify-center cursor-pointer transition-colors"
        >
          <img src={menos} width={12} height={12} alt="-" />
        </button>
      </div>
      <div
        data-tooltip-id={prefixoTooltip ? `${prefixoTooltip}-quantidade` : undefined}
        data-tooltip-html={prefixoTooltip ? "Quantidade selecionada" : undefined}
        className="mx-2 bg-[#350973] w-6 h-6 sm:w-7 sm:h-7 rounded sm:rounded-[5px] flex items-center justify-center"
      >
        <span className="text-white font-bold text-xs sm:text-sm">{quantidade}</span>
      </div>
      <div
        data-tooltip-id={prefixoTooltip ? `${prefixoTooltip}-aumentar` : undefined}
        data-tooltip-html={prefixoTooltip ? "Aumentar quantidade" : undefined}
      >
        <button
          type="button"
          onClick={onAumentar}
          className="bg-[#6411D9] hover:bg-[#834EDB] w-6 h-6 sm:w-7 sm:h-7 rounded sm:rounded-[5px] flex items-center justify-center cursor-pointer transition-colors"
        >
          <img src={mais} width={12} height={12} alt="+" />
        </button>
      </div>
    </div>
  );
}

function CardImovelCompacto({
  titulo,
  posse,
  iconePreco,
  precoExibido,
  quantidade,
  onDiminuir,
  onAumentar,
  onComprar,
  podeComprar,
  imagem,
  altImagem,
  tooltipPrefix,
  tooltipPosse,
  tooltipPreco,
  tooltipComprar,
  incluirTooltipsQtd = false,
}) {
  return (
    <div className="flex flex-col p-4 bg-[#290064] rounded-[20px] mb-4 max-w-[400px] max-h-[350px] relative w-[90vw] sm:w-[60vw] md:w-[30vw] lg:w-[20vw] shadow-xl">
      <div className="flex-1 flex flex-row">
        <div className="flex-1 mr-4 flex flex-col justify-between">
          <div className="flex justify-between">
            <div className="w-[70%] bg-[#F27405] rounded-[5px] p-2">
              <span className="text-white font-bold text-base pl-[5px] block">{titulo}</span>
            </div>
            <div
              className="w-[25%] bg-[#6411D9] rounded-[10px] border-2 border-[#F27405] flex justify-center items-center"
              data-tooltip-id={`${tooltipPrefix}-posse`}
              data-tooltip-html={tooltipPosse}
            >
              <span className="text-white font-bold text-base text-center">{posse}</span>
            </div>
          </div>

          <div className="flex justify-between mt-1">
            <div
              className="w-[50%] mt-1 bg-[#6411D9] rounded-[2px] flex justify-between items-center px-2 py-0.5"
              data-tooltip-id={`${tooltipPrefix}-preco`}
              data-tooltip-html={tooltipPreco}
            >
              <img className="w-4" src={iconePreco} alt="" />
              <span className="text-white font-bold text-base">{formatarNumero(precoExibido)}</span>
            </div>
            <SeletorQuantidade
              quantidade={quantidade}
              onDiminuir={onDiminuir}
              onAumentar={onAumentar}
              prefixoTooltip={incluirTooltipsQtd ? tooltipPrefix : undefined}
            />
          </div>
        </div>

        <div className="flex flex-col justify-around">
          <div data-tooltip-id={`${tooltipPrefix}-comprar`} data-tooltip-html={tooltipComprar}>
            <div
              style={getBotaoCompraStyle({ podeComprar })}
              className="flex-1 aspect-square rounded-[10px] flex justify-center items-center"
            >
              <button
                type="button"
                onClick={onComprar}
                className="w-[60px] h-[60px] sm:w-[80px] sm:h-[80px] rounded-[10px] flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
              >
                <img src={imagem} alt={altImagem} className="w-[60%] h-[60%] object-contain" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <TooltipPadrao id={`${tooltipPrefix}-preco`} />
      <TooltipPadrao id={`${tooltipPrefix}-comprar`} />
      <TooltipPadrao id={`${tooltipPrefix}-posse`} />
      {incluirTooltipsQtd && (
        <>
          <TooltipPadrao id={`${tooltipPrefix}-diminuir`} />
          <TooltipPadrao id={`${tooltipPrefix}-quantidade`} />
          <TooltipPadrao id={`${tooltipPrefix}-aumentar`} />
        </>
      )}
    </div>
  );
}

function CardImovelPre270({
  titulo,
  labelPreco,
  precoUnitario,
  quantidade,
  posse,
  faturamento,
  rentabilidade,
  onDiminuir,
  onAumentar,
  onComprar,
  podeComprar,
  imagem,
  altImagem,
  tooltipPrefix,
  tooltipPreco,
  tooltipTotal,
  tooltipComprar,
  incluirTooltipsExtras = false,
}) {
  return (
    <div className="flex flex-col p-4 bg-[#290064] rounded-[20px] mb-4 min-h-[20vh] max-w-[400px] relative w-[90vw] sm:w-[60vw] md:w-[30vw] lg:w-[20vw] shadow-xl">
      <div className="flex-1 flex flex-row">
        <div className="flex-1 mr-4 flex flex-col justify-between">
          <div className="bg-[#F27405] rounded-[5px] p-2">
            <span className="text-white font-bold text-base block">{titulo}</span>
          </div>
          <div
            className="mt-1 ml-5"
            data-tooltip-id={`${tooltipPrefix}-preco`}
            data-tooltip-html={tooltipPreco}
          >
            <div className="bg-[#6411D9] rounded-[2px] flex justify-between items-center px-2 py-0.5">
              <span className="text-white font-bold text-base">{labelPreco}</span>
              <span className="text-white font-bold text-base">{formatarNumero(precoUnitario)}</span>
            </div>
          </div>
          <div
            className="mt-1 ml-5"
            data-tooltip-id={`${tooltipPrefix}-total`}
            data-tooltip-html={tooltipTotal}
          >
            <div className="bg-[#350973] rounded-[5px] h-6 sm:h-7 flex justify-between items-center px-2">
              <span className="text-white font-bold text-xs sm:text-sm">Valor total</span>
              <span className="text-white font-bold text-xs sm:text-sm">
                {formatarNumero(precoUnitario * quantidade)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-around">
          <div data-tooltip-id={`${tooltipPrefix}-comprar`} data-tooltip-html={tooltipComprar}>
            <div
              style={getBotaoCompraStyle({ podeComprar })}
              className="flex-1 aspect-square rounded-[10px] flex justify-center items-center"
            >
              <button
                type="button"
                onClick={onComprar}
                className="w-[60px] h-[60px] sm:w-[80px] sm:h-[80px] rounded-[10px] flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
              >
                <img src={imagem} alt={altImagem} className="w-[60%] h-[60%] object-contain" />
              </button>
            </div>
          </div>
          <SeletorQuantidade
            quantidade={quantidade}
            onDiminuir={onDiminuir}
            onAumentar={onAumentar}
            prefixoTooltip={incluirTooltipsExtras ? tooltipPrefix : undefined}
          />
        </div>
      </div>

      <div className="bg-[#F27405] rounded-[20px] flex justify-between items-center px-4 py-2 mt-2 min-h-[40px]">
        <div
          data-tooltip-id={incluirTooltipsExtras ? `${tooltipPrefix}-faturamento` : undefined}
          data-tooltip-html={incluirTooltipsExtras ? "Valor faturado no dia anterior" : undefined}
          className="flex items-center"
        >
          <img src={DolarImg} width={16} height={16} alt="" />
          <span className="text-white font-bold text-base ml-2">
            {(faturamento || 0).toLocaleString("pt-BR")}
          </span>
        </div>
        <div
          data-tooltip-id={incluirTooltipsExtras ? `${tooltipPrefix}-rentabilidade` : undefined}
          data-tooltip-html={incluirTooltipsExtras ? "Rentabilidade atual" : undefined}
          className="flex items-center"
        >
          <span className="text-white font-bold text-base mr-2">
            {(rentabilidade || 0).toFixed(2)}
          </span>
          <img src={porcem} width={14} height={14} alt="%" />
        </div>
      </div>

      <div
        data-tooltip-id={incluirTooltipsExtras ? `${tooltipPrefix}-posse` : undefined}
        data-tooltip-html={incluirTooltipsExtras ? "Quantidade que você possui" : undefined}
        className="bg-[#6411D9] w-10 h-10 sm:w-12 sm:h-12 rounded-[10px] border-2 border-[#F27405] absolute -left-5 sm:-left-6 top-1/2 -translate-y-1/2 flex justify-center items-center"
      >
        <span className="text-white font-bold text-xs sm:text-base">{posse}</span>
      </div>

      <TooltipPadrao id={`${tooltipPrefix}-preco`} />
      <TooltipPadrao id={`${tooltipPrefix}-total`} />
      <TooltipPadrao id={`${tooltipPrefix}-comprar`} />
      {incluirTooltipsExtras && (
        <>
          <TooltipPadrao id={`${tooltipPrefix}-diminuir`} />
          <TooltipPadrao id={`${tooltipPrefix}-quantidade`} />
          <TooltipPadrao id={`${tooltipPrefix}-aumentar`} />
          <TooltipPadrao id={`${tooltipPrefix}-faturamento`} />
          <TooltipPadrao id={`${tooltipPrefix}-rentabilidade`} />
          <TooltipPadrao id={`${tooltipPrefix}-posse`} />
        </>
      )}
    </div>
  );
}

export default function Buy() {
  const [isNKeyDown, setIsNKeyDown] = useState(false);

  // ── Zustand — seletores granulares (só o dinâmico) ────────────────────────
  const dia        = useCentralStore((s) => s.dia);
  const setorAtivo = useCentralStore((s) => s.setorAtivo);
  const algumModalAberto = useCentralStore((s) => s.algumModalAberto);
  const atualizarDados   = useCentralStore((s) => s.atualizarDados);
  const atualizarLote    = useCentralStore((s) => s.atualizarLote);

  // Quantidades dinâmicas
  const qtdTerrenos = useCentralStore((s) => s.edificiosBase.terrenos.quantidade);
  const qtdLojasP   = useCentralStore((s) => s.edificiosBase.lojasP.quantidade);
  const qtdLojasM   = useCentralStore((s) => s.edificiosBase.lojasM.quantidade);
  const qtdLojasG   = useCentralStore((s) => s.edificiosBase.lojasG.quantidade);

  // Faturamentos (exibição no rodapé dos cards pré-270)
  const fatuTerrenos = useCentralStore((s) => s.edificiosBase.terrenos.faturamentoTotal ?? 0);
  const fatuLojasP   = useCentralStore((s) => s.edificiosBase.lojasP.faturamentoTotal ?? 0);
  const fatuLojasM   = useCentralStore((s) => s.edificiosBase.lojasM.faturamentoTotal ?? 0);
  const fatuLojasG   = useCentralStore((s) => s.edificiosBase.lojasG.faturamentoTotal ?? 0);

  // ── Economy Context ───────────────────────────────────────────────────────
  const { economiaSetores, atualizarEco, setEconomiaSetores } = useContext(DadosEconomyGlobalContext);
  const saldo = economiaSetores.saldo;

  // ── Backend autoritativo (Fase 5A: vertical slice de imóveis base) ────────
  const backendStatus = useUiStore((s) => s.backendStatus);
  const activeSaveId = useUiStore((s) => s.activeSaveId);
  const buyBaseBuildingMutation = useBuyBaseBuildingMutation();

  const [buttonConstructAudio] = useSound(constructorAudio);
  const [buttonAlertAudio]     = useSound(alertAudio);
  const [buttonPayTerrain]     = useSound(payTerrain);
  const [buttonQtdAudio]       = useSound(qtdAudio);

  const { resultadoTerrenos, resultadoLojasP, resultadoLojasM, resultadoLojasG } = Statistic();

  const [quantidadeTerrenos, setQuantidadeTerrenos] = useState(1);
  const [quantidadeLojasP,   setQuantidadeLojasP]   = useState(1);
  const [quantidadeLojasM,   setQuantidadeLojasM]   = useState(1);
  const [quantidadeLojasG,   setQuantidadeLojasG]   = useState(1);

  // ── Handlers de quantidade ────────────────────────────────────────────────
  const AumentarQuantidadeTerrenos = useCallback(() => { buttonQtdAudio(); setQuantidadeTerrenos(q => q + 1); }, [buttonQtdAudio]);
  const DiminuirQuantidadeTerrenos  = useCallback(() => { buttonQtdAudio(); setQuantidadeTerrenos(q => Math.max(1, q - 1)); }, [buttonQtdAudio]);
  const AumentarQuantidadeLojasP    = useCallback(() => { buttonQtdAudio(); setQuantidadeLojasP(q => q + 1); }, [buttonQtdAudio]);
  const DiminuirQuantidadeLojasP    = useCallback(() => { buttonQtdAudio(); setQuantidadeLojasP(q => Math.max(1, q - 1)); }, [buttonQtdAudio]);
  const AumentarQuantidadeLojasM    = useCallback(() => { buttonQtdAudio(); setQuantidadeLojasM(q => q + 1); }, [buttonQtdAudio]);
  const DiminuirQuantidadeLojasM    = useCallback(() => { buttonQtdAudio(); setQuantidadeLojasM(q => Math.max(1, q - 1)); }, [buttonQtdAudio]);
  const AumentarQuantidadeLojasG    = useCallback(() => { buttonQtdAudio(); setQuantidadeLojasG(q => q + 1); }, [buttonQtdAudio]);
  const DiminuirQuantidadeLojasG    = useCallback(() => { buttonQtdAudio(); setQuantidadeLojasG(q => Math.max(1, q - 1)); }, [buttonQtdAudio]);

  // ── Flags de compra ───────────────────────────────────────────────────────
  const podeComprarTerreno = useMemo(
    () => saldo >= T_PRECO * quantidadeTerrenos,
    [saldo, quantidadeTerrenos]
  );

  const podeComprarLojaP = useMemo(
    () => qtdTerrenos >= P_NEC_T * quantidadeLojasP && saldo >= P_PRECO * quantidadeLojasP,
    [qtdTerrenos, quantidadeLojasP, saldo]
  );

  const podeComprarLojaM = useMemo(
    () => qtdTerrenos >= M_NEC_T * quantidadeLojasM && saldo >= M_PRECO * quantidadeLojasM,
    [qtdTerrenos, quantidadeLojasM, saldo]
  );

  const podeComprarLojaG = useMemo(
    () => qtdTerrenos >= G_NEC_T * quantidadeLojasG && saldo >= G_PRECO * quantidadeLojasG,
    [qtdTerrenos, quantidadeLojasG, saldo]
  );

  // ── Funções de compra ─────────────────────────────────────────────────────
  const comprarImovelBaseNoBackend = useCallback(async (baseId, quantity, audioFn) => {
    try {
      const res = await buyBaseBuildingMutation.mutateAsync({
        saveId: activeSaveId,
        baseId,
        quantity,
      });
      audioFn();
      applyAuthoritativeSaveToLegacyStores(res.save, {
        updateCentralStore: (updater) => {
          useCentralStore.setState(updater);
        },
        setEconomiaSetores,
      });
    } catch (err) {
      buttonAlertAudio();
      const message = err instanceof Error ? err.message : "Erro ao comprar imóvel no servidor.";
      atualizarDados("modalAlert", {
        estadoModal: true,
        head: "Operação recusada",
        content: message,
      });
    }
  }, [activeSaveId, buyBaseBuildingMutation, buttonAlertAudio, atualizarDados, setEconomiaSetores]);

  const ComprarTerreno = useCallback(() => {
    if (backendStatus === "online" && activeSaveId) {
      void comprarImovelBaseNoBackend("terrenos", quantidadeTerrenos, buttonPayTerrain);
      return;
    }
    const custo = T_PRECO * quantidadeTerrenos;
    if (saldo < custo) {
      buttonAlertAudio();
      atualizarDados("modalAlert", { estadoModal: true, head: "Saldo insuficiente", content: "Junte mais saldo." });
      return;
    }
    buttonPayTerrain();
    atualizarLote([
      [["edificiosBase", "terrenos", "quantidade"], qtdTerrenos + quantidadeTerrenos],
    ]);
    atualizarEco("saldo", saldo - custo);
  }, [backendStatus, activeSaveId, comprarImovelBaseNoBackend, qtdTerrenos, quantidadeTerrenos, saldo, buttonAlertAudio, buttonPayTerrain, atualizarDados, atualizarLote, atualizarEco]);

  const ComprarLojaP = useCallback(() => {
    if (backendStatus === "online" && activeSaveId) {
      void comprarImovelBaseNoBackend("lojasP", quantidadeLojasP, buttonConstructAudio);
      return;
    }
    const custo      = P_PRECO * quantidadeLojasP;
    const terrenosNec = P_NEC_T * quantidadeLojasP;
    if (qtdTerrenos < terrenosNec) {
      buttonAlertAudio();
      atualizarDados("modalAlert", { estadoModal: true, head: "Terrenos insuficientes", content: "Compre mais terrenos." });
      return;
    }
    if (saldo < custo) {
      buttonAlertAudio();
      atualizarDados("modalAlert", { estadoModal: true, head: "Saldo insuficiente", content: "Junte mais saldo." });
      return;
    }
    buttonConstructAudio();
    atualizarLote([
      [["edificiosBase", "lojasP",   "quantidade"], qtdLojasP   + quantidadeLojasP],
      [["edificiosBase", "terrenos", "quantidade"], qtdTerrenos - terrenosNec],
    ]);
    atualizarEco("saldo", saldo - custo);
  }, [backendStatus, activeSaveId, comprarImovelBaseNoBackend, qtdTerrenos, qtdLojasP, quantidadeLojasP, saldo, buttonAlertAudio, buttonConstructAudio, atualizarDados, atualizarLote, atualizarEco]);

  const ComprarLojaM = useCallback(() => {
    if (backendStatus === "online" && activeSaveId) {
      void comprarImovelBaseNoBackend("lojasM", quantidadeLojasM, buttonConstructAudio);
      return;
    }
    const custo      = M_PRECO * quantidadeLojasM;
    const terrenosNec = M_NEC_T * quantidadeLojasM;
    if (qtdTerrenos < terrenosNec) {
      buttonAlertAudio();
      atualizarDados("modalAlert", { estadoModal: true, head: "Terrenos insuficientes", content: "Compre mais terrenos." });
      return;
    }
    if (saldo < custo) {
      buttonAlertAudio();
      atualizarDados("modalAlert", { estadoModal: true, head: "Saldo insuficiente", content: "Junte mais saldo." });
      return;
    }
    buttonConstructAudio();
    atualizarLote([
      [["edificiosBase", "lojasM",   "quantidade"], qtdLojasM   + quantidadeLojasM],
      [["edificiosBase", "terrenos", "quantidade"], qtdTerrenos - terrenosNec],
    ]);
    atualizarEco("saldo", saldo - custo);
  }, [backendStatus, activeSaveId, comprarImovelBaseNoBackend, qtdTerrenos, qtdLojasM, quantidadeLojasM, saldo, buttonAlertAudio, buttonConstructAudio, atualizarDados, atualizarLote, atualizarEco]);

  const ComprarLojaG = useCallback(() => {
    if (backendStatus === "online" && activeSaveId) {
      void comprarImovelBaseNoBackend("lojasG", quantidadeLojasG, buttonConstructAudio);
      return;
    }
    const custo      = G_PRECO * quantidadeLojasG;
    const terrenosNec = G_NEC_T * quantidadeLojasG;
    if (qtdTerrenos < terrenosNec) {
      buttonAlertAudio();
      atualizarDados("modalAlert", { estadoModal: true, head: "Terrenos insuficientes", content: "Compre mais terrenos." });
      return;
    }
    if (saldo < custo) {
      buttonAlertAudio();
      atualizarDados("modalAlert", { estadoModal: true, head: "Saldo insuficiente", content: "Junte mais saldo." });
      return;
    }
    buttonConstructAudio();
    atualizarLote([
      [["edificiosBase", "lojasG",   "quantidade"], qtdLojasG   + quantidadeLojasG],
      [["edificiosBase", "terrenos", "quantidade"], qtdTerrenos - terrenosNec],
    ]);
    atualizarEco("saldo", saldo - custo);
  }, [backendStatus, activeSaveId, comprarImovelBaseNoBackend, qtdTerrenos, qtdLojasG, quantidadeLojasG, saldo, buttonAlertAudio, buttonConstructAudio, atualizarDados, atualizarLote, atualizarEco]);

  // ── Hotkeys ───────────────────────────────────────────────────────────────
  const hotkeyGuard = dia <= 1 || algumModalAberto?.();

  useHotkeys("q", () => { if (hotkeyGuard || isNKeyDown) return; setIsNKeyDown(true); ComprarTerreno(); }, { keydown: true,  keyup: false, enableOnTags: ["INPUT","TEXTAREA","SELECT"] });
  useHotkeys("q", () => { setIsNKeyDown(false); },                                                         { keydown: false, keyup: true,  enableOnTags: ["INPUT","TEXTAREA","SELECT"] });
  useHotkeys("w", () => { if (hotkeyGuard || isNKeyDown) return; setIsNKeyDown(true); ComprarLojaP(); },   { keydown: true,  keyup: false, enableOnTags: ["INPUT","TEXTAREA","SELECT"] });
  useHotkeys("w", () => { setIsNKeyDown(false); },                                                         { keydown: false, keyup: true,  enableOnTags: ["INPUT","TEXTAREA","SELECT"] });
  useHotkeys("e", () => { if (hotkeyGuard || isNKeyDown) return; setIsNKeyDown(true); ComprarLojaM(); },   { keydown: true,  keyup: false, enableOnTags: ["INPUT","TEXTAREA","SELECT"] });
  useHotkeys("e", () => { setIsNKeyDown(false); },                                                         { keydown: false, keyup: true,  enableOnTags: ["INPUT","TEXTAREA","SELECT"] });
  useHotkeys("r", () => { if (hotkeyGuard || isNKeyDown) return; setIsNKeyDown(true); ComprarLojaG(); },   { keydown: true,  keyup: false, enableOnTags: ["INPUT","TEXTAREA","SELECT"] });
  useHotkeys("r", () => { setIsNKeyDown(false); },                                                         { keydown: false, keyup: true,  enableOnTags: ["INPUT","TEXTAREA","SELECT"] });

  // ── Roteamento pós dia 269 ────────────────────────────────────────────────
  if (dia > 269) {
    if (setorAtivo === "carteira") return <SidebarCard />;
    if (["mercado", "estoque", "gerenciamento", "ecossistema"].includes(setorAtivo)) return <SideInformations />;

    return (
      <div className="flex justify-between h-full pt-10 pb-10 flex-col w-full">
        <div className="flex justify-around flex-col w-full">
          <CardImovelCompacto
            titulo="Terreno"
            posse={qtdTerrenos}
            iconePreco={DolarImg}
            precoExibido={T_PRECO}
            quantidade={quantidadeTerrenos}
            onDiminuir={DiminuirQuantidadeTerrenos}
            onAumentar={AumentarQuantidadeTerrenos}
            onComprar={ComprarTerreno}
            podeComprar={podeComprarTerreno}
            imagem={terrenoImg}
            altImagem="terreno"
            tooltipPrefix="tooltip-terreno"
            tooltipPosse="Quantidade total que você já possui desse imóvel"
            tooltipPreco="Custo para comprar um terreno"
            tooltipComprar="Comprar terreno (Q)"
            incluirTooltipsQtd
          />
          <CardImovelCompacto
            titulo="Imóvel Pequeno"
            posse={qtdLojasP}
            iconePreco={martelo}
            precoExibido={P_PRECO * quantidadeLojasP}
            quantidade={quantidadeLojasP}
            onDiminuir={DiminuirQuantidadeLojasP}
            onAumentar={AumentarQuantidadeLojasP}
            onComprar={ComprarLojaP}
            podeComprar={podeComprarLojaP}
            imagem={LojaPImg}
            altImagem="loja pequena"
            tooltipPrefix="tooltip-lojap"
            tooltipPosse="Quantidade total que você já possui"
            tooltipPreco={`Custo de construção. Requer ${P_NEC_T} terreno(s)`}
            tooltipComprar={`<div><p>Comprar imóvel pequeno (W)</p><p>Precisa de ${P_NEC_T} terreno(s).</p></div>`}
          />
          <CardImovelCompacto
            titulo="Imóvel Médio"
            posse={qtdLojasM}
            iconePreco={martelo}
            precoExibido={M_PRECO * quantidadeLojasM}
            quantidade={quantidadeLojasM}
            onDiminuir={DiminuirQuantidadeLojasM}
            onAumentar={AumentarQuantidadeLojasM}
            onComprar={ComprarLojaM}
            podeComprar={podeComprarLojaM}
            imagem={LojaMImg}
            altImagem="loja média"
            tooltipPrefix="tooltip-lojam"
            tooltipPosse="Quantidade total que você já possui"
            tooltipPreco={`Custo de construção. Requer ${M_NEC_T} terrenos`}
            tooltipComprar={`<div><p>Comprar imóvel médio (E)</p><p>Precisa de ${M_NEC_T} terrenos.</p></div>`}
          />
          <CardImovelCompacto
            titulo="Imóvel Grande"
            posse={qtdLojasG}
            iconePreco={martelo}
            precoExibido={G_PRECO * quantidadeLojasG}
            quantidade={quantidadeLojasG}
            onDiminuir={DiminuirQuantidadeLojasG}
            onAumentar={AumentarQuantidadeLojasG}
            onComprar={ComprarLojaG}
            podeComprar={podeComprarLojaG}
            imagem={LojaGImg}
            altImagem="loja grande"
            tooltipPrefix="tooltip-lojag"
            tooltipPosse="Quantidade total que você já possui"
            tooltipPreco={`Custo de construção. Requer ${G_NEC_T} terrenos`}
            tooltipComprar={`<div><p>Comprar imóvel grande (R)</p><p>Precisa de ${G_NEC_T} terrenos.</p></div>`}
          />
        </div>
        <LoanCarousel />
      </div>
    );
  }

  // ── Render pré-dia 270 ────────────────────────────────────────────────────
  return (
    <div className="flex justify-around flex-col w-full">
      <CardImovelPre270
        titulo="Terreno"
        labelPreco="Valor"
        precoUnitario={T_PRECO}
        quantidade={quantidadeTerrenos}
        posse={qtdTerrenos}
        faturamento={fatuTerrenos}
        rentabilidade={resultadoTerrenos}
        onDiminuir={DiminuirQuantidadeTerrenos}
        onAumentar={AumentarQuantidadeTerrenos}
        onComprar={ComprarTerreno}
        podeComprar={podeComprarTerreno}
        imagem={terrenoImg}
        altImagem="terreno"
        tooltipPrefix="tooltip-terreno"
        tooltipPreco="Preço unitário para comprar um terreno"
        tooltipTotal="Custo total considerando a quantidade escolhida"
        tooltipComprar="Comprar terreno (Q)"
        incluirTooltipsExtras
      />
      <CardImovelPre270
        titulo="Imóvel Pequeno"
        labelPreco="Construção"
        precoUnitario={P_PRECO}
        quantidade={quantidadeLojasP}
        posse={qtdLojasP}
        faturamento={fatuLojasP}
        rentabilidade={resultadoLojasP}
        onDiminuir={DiminuirQuantidadeLojasP}
        onAumentar={AumentarQuantidadeLojasP}
        onComprar={ComprarLojaP}
        podeComprar={podeComprarLojaP}
        imagem={LojaPImg}
        altImagem="loja pequena"
        tooltipPrefix="tooltip-lojap"
        tooltipPreco={`Construção. Requer ${P_NEC_T} terreno`}
        tooltipTotal="Custo total considerando a quantidade"
        tooltipComprar={`Comprar imóvel pequeno (W). Requer ${P_NEC_T} terreno.`}
      />
      <CardImovelPre270
        titulo="Imóvel Médio"
        labelPreco="Construção"
        precoUnitario={M_PRECO}
        quantidade={quantidadeLojasM}
        posse={qtdLojasM}
        faturamento={fatuLojasM}
        rentabilidade={resultadoLojasM}
        onDiminuir={DiminuirQuantidadeLojasM}
        onAumentar={AumentarQuantidadeLojasM}
        onComprar={ComprarLojaM}
        podeComprar={podeComprarLojaM}
        imagem={LojaMImg}
        altImagem="loja média"
        tooltipPrefix="tooltip-lojam"
        tooltipPreco={`Construção. Requer ${M_NEC_T} terrenos`}
        tooltipTotal="Custo total"
        tooltipComprar={`Comprar imóvel médio (E). Requer ${M_NEC_T} terrenos.`}
      />
      <CardImovelPre270
        titulo="Imóvel Grande"
        labelPreco="Construção"
        precoUnitario={G_PRECO}
        quantidade={quantidadeLojasG}
        posse={qtdLojasG}
        faturamento={fatuLojasG}
        rentabilidade={resultadoLojasG}
        onDiminuir={DiminuirQuantidadeLojasG}
        onAumentar={AumentarQuantidadeLojasG}
        onComprar={ComprarLojaG}
        podeComprar={podeComprarLojaG}
        imagem={LojaGImg}
        altImagem="loja grande"
        tooltipPrefix="tooltip-lojag"
        tooltipPreco={`Construção. Requer ${G_NEC_T} terrenos`}
        tooltipTotal="Custo total"
        tooltipComprar={`Comprar imóvel grande (R). Requer ${G_NEC_T} terrenos.`}
      />
    </div>
  );
}
