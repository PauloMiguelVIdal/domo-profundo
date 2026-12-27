import { useState, useMemo, useContext } from "react";
import { AlertCircle, ArrowRight } from "lucide-react";
import { Stepper } from "./ui";
import { useGame } from "../components/GameContext";
import { useBuildingFromFormula } from "./useBuildingFromFormula";
import { productsCatalog } from "../components/TablePrice";
import { DadosEconomyGlobalContext } from "../dadosEconomyGlobal";
import { useCentralStore } from "../stores/useCentralStore";
import { useUiStore } from "../stores/uiStore";
import { useStartProductionMutation } from "../hooks/useGameApi";
import { toCanonicalRecipeId } from "../lib/catalogBridge";
import { applyAuthoritativeSaveToLegacyStores } from "../lib/stateAdapter";

export default function ProductionCard({
  formula,
  quantidadeReal,
  edificioConfig: edificioConfigProp = null,
}) { // <-- Adicionado prop
  const { stock, startProduction, productionQueue } = useGame();
  const { setEconomiaSetores } = useContext(DadosEconomyGlobalContext);
  const backendStatus = useUiStore((s) => s.backendStatus);
  const activeSaveId = useUiStore((s) => s.activeSaveId);
  const startProductionMutation = useStartProductionMutation();
  const isBackendOnline = backendStatus === "online" && Boolean(activeSaveId);
  const [quantidade, setQuantidade] = useState(1);
  const [erroServidor, setErroServidor] = useState(null);

  // Passa a quantidadeReal e edificioConfig para o hook
  const { quantidadeAtiva, nivel, maxAcoesSimultaneas, edificio, edificioConfig } =
    useBuildingFromFormula(
      formula,
      quantidadeReal, // <-- Passando a quantidade real
      edificioConfigProp
    );

  const producoesAtivas = useMemo(() => {
    if (!productionQueue) return 0;
    const formulaIds = new Set(
      (edificioConfig?.formulas || [formula]).map((f) => f.id)
    );
    return productionQueue.filter(
      (p) => p.status === "ativa" && formulaIds.has(p.formulaId)
    ).length;
  }, [productionQueue, formula, edificioConfig]);

  const calcularMaximo = () => {
    // Se quantidadeAtiva for 0 (edifício não construído), retorna 0
    if (!quantidadeAtiva || quantidadeAtiva <= 0) return 0;

    // Limite de estoque (baseado nos inputs)
    const limiteEstoque = Math.min(
      ...Object.entries(formula.input).map(
        ([produto, qtd]) => Math.floor((stock[produto] || 0) / qtd)
      )
    );

    // Limite estrutural (capacidade de produção dos edifícios)
    const limiteEstrutural = (formula.capacidadePorEdificio || 0) * quantidadeAtiva;

    return Math.max(0, Math.min(limiteEstoque, limiteEstrutural));
  };

  const maximo = calcularMaximo();
  const podeIniciar = producoesAtivas < maxAcoesSimultaneas && maximo >= quantidade && quantidadeAtiva > 0;

  async function iniciar() {
    if (!podeIniciar) return;
    setErroServidor(null);

    if (isBackendOnline && activeSaveId) {
      if (startProductionMutation.isPending) return;
      const recipeId = toCanonicalRecipeId(
        formula.id,
        edificioConfig?.nomeEdificio ?? edificio?.nome
      );
      if (!recipeId) {
        setErroServidor("Receita não encontrada no catálogo do servidor.");
        return;
      }
      try {
        const res = await startProductionMutation.mutateAsync({
          saveId: activeSaveId,
          recipeId,
          batches: quantidade,
        });
        applyAuthoritativeSaveToLegacyStores(res.save, {
          updateCentralStore: (updater) => {
            useCentralStore.setState(updater);
          },
          setEconomiaSetores,
        });
        setQuantidade(1);
      } catch (err) {
        setErroServidor(err instanceof Error ? err.message : "Erro ao iniciar produção.");
      }
      return;
    }

    startProduction({ formula, quantidade, buildingCount: quantidadeAtiva });
    setQuantidade(1);
  }

  const ajustarQuantidade = (op) => {
    if (op === "aumentar" && quantidade < maximo) setQuantidade(q => q + 1);
    if (op === "diminuir" && quantidade > 1) setQuantidade(q => q - 1);
    if (op === "max") setQuantidade(maximo);
  };

  const motivoBloqueio = (() => {
    if (quantidadeAtiva <= 0) return "Nenhum edifício construído";
    if (producoesAtivas >= maxAcoesSimultaneas) return "Fila Cheia";
    if (maximo === 0) return "Recursos Insuficientes";
    return null;
  })();

  return (
    <div className="p-5 flex flex-col bg-white/5 border border-white/10 rounded-[1.5rem] backdrop-blur-md">

      {/* HEADER */}
      <div className="mb-4">
        <h3 className="text-white font-black text-base uppercase tracking-tight">
          {formula.nome}
        </h3>
        <div className="flex gap-4 mt-1">
          <div className="flex flex-col">
            <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest">Estrutura</span>
            <span className="text-[11px] text-white/90 font-medium">Qtd: {quantidadeAtiva} • Nív: {nivel}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest">Fila</span>
            <span className="text-[11px] text-white/90 font-medium">{producoesAtivas} / {maxAcoesSimultaneas}</span>
          </div>
        </div>
      </div>

      {/* FLUXO: ENTRADA → SAÍDA */}
      <div className="flex gap-2 items-stretch mb-4">

        {/* ENTRADA */}
        <div className="flex-1 bg-black/20 rounded-xl p-3 border border-white/5">
          <span className="text-[10px] text-white/30 uppercase font-black tracking-[0.2em] block mb-2">
            Entrada × {quantidade}
          </span>
          <div className="flex flex-col gap-2">
            {Object.entries(formula.input).map(([id, qtdUnitária]) => {
              const produto = productsCatalog[id];
              const totalNecessario = qtdUnitária * quantidade;
              const temEstoque = (stock[id] || 0) >= totalNecessario;

              return (
                <div key={id} className="flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm">{produto?.icon}</span>
                    <span className="text-white/60 font-bold uppercase truncate max-w-[70px]">{produto?.nome}</span>
                  </div>
                  <span className={`font-black shrink-0 ${temEstoque ? "text-white" : "text-red-400"}`}>
                    {totalNecessario}
                    <span className="text-white/30 font-medium ml-0.5">{produto?.unidade}</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Seta central */}
        <div className="flex items-center shrink-0">
          <ArrowRight size={14} className="text-white/20" />
        </div>

        {/* SAÍDA */}
        <div className="flex-1 bg-black/20 rounded-xl p-3 border border-white/5">
          <span className="text-[10px] text-emerald-400/60 uppercase font-black tracking-[0.2em] block mb-2">
            Saída × {quantidade}
          </span>
          <div className="flex flex-col gap-2">
            {Object.entries(formula.output).map(([id, qtdUnitária]) => {
              const produto = productsCatalog[id];
              const totalSaida = qtdUnitária * quantidade;

              return (
                <div key={id} className="flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm">{produto?.icon}</span>
                    <span className="text-white/60 font-bold uppercase truncate max-w-[70px]">{produto?.nome}</span>
                  </div>
                  <span className="font-black text-emerald-400 shrink-0">
                    +{totalSaida}
                    <span className="text-white/30 font-medium ml-0.5">{produto?.unidade}</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* SELETOR DE QUANTIDADE */}
      <Stepper
        size="md"
        editable
        value={quantidade}
        min={1}
        max={maximo}
        onDecrement={() => ajustarQuantidade("diminuir")}
        onIncrement={() => ajustarQuantidade("aumentar")}
        onChange={setQuantidade}
        onMax={() => ajustarQuantidade("max")}
        maxLabel={`Máximo: ${maximo}`}
        className="mb-4"
      />

      {erroServidor && (
        <div className="mb-3 rounded-xl border border-red-400/40 bg-red-500/10 px-3 py-2 text-[11px] text-red-300">
          {erroServidor}
        </div>
      )}

      {/* BOTÃO */}
      <button
        onClick={() => void iniciar()}
        disabled={!podeIniciar || startProductionMutation.isPending}
        className={`
          w-full py-3 rounded-2xl font-bold text-xs uppercase tracking-[0.15em] transition-all duration-300
          flex items-center justify-center gap-2
          ${podeIniciar
            ? "bg-white text-black hover:bg-white/90 shadow-lg"
            : "bg-white/5 text-white/20 cursor-not-allowed border border-white/5"}
        `}
      >
        {motivoBloqueio ? (
          <><AlertCircle size={14} /> {motivoBloqueio}</>
        ) : (
          "Iniciar Produção"
        )}
      </button>

      <p className="text-[10px] text-center text-white/20 mt-3 font-medium uppercase tracking-widest">
        Capacidade: {maxAcoesSimultaneas} ações simultâneas
      </p>
    </div>
  );
}