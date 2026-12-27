// SellCard.jsx
import { useGame } from "./GameContext";
import { productsCatalog } from "./TablePrice";
import { Clock, Box, Scale, TrendingUp } from "lucide-react";
import React, { useContext, useState } from "react";
import { DadosEconomyGlobalContext } from "../dadosEconomyGlobal";
import { useCentralStore } from "../stores/useCentralStore";
import { useUiStore } from "../stores/uiStore";
import { useAcceptSalesContractMutation } from "../hooks/useGameApi";
import { applyAuthoritativeSaveToLegacyStores } from "../lib/stateAdapter";

export default function SellCard({ contrato, edificio }) {
  const { stock, startSale, sellQueue } = useGame();
  const { setEconomiaSetores } = useContext(DadosEconomyGlobalContext);
  const backendStatus = useUiStore((s) => s.backendStatus);
  const activeSaveId = useUiStore((s) => s.activeSaveId);
  const acceptContractMutation = useAcceptSalesContractMutation();
  const isBackendOnline = backendStatus === "online" && Boolean(activeSaveId);
  const [aceito, setAceito] = useState(false);
  const [erroServidor, setErroServidor] = useState(null); 
  const produtoInfo = productsCatalog[contrato.productId];
  const estoqueAtual = stock[contrato.productId] || 0;
  


  const podeVender = estoqueAtual >= contrato.quantidade;

  return (
    <div className="p-5 flex flex-col h-full justify-between">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-white font-black text-lg uppercase">{produtoInfo?.nome}</h3>
          <span className="text-[10px] text-green-400 font-bold">Margem: +{contrato.margemAplicada}%</span>
        </div>
        <span className="text-3xl">{produtoInfo?.icon}</span>
      </div>

      <div className="my-4 space-y-2 bg-black/20 p-3 rounded-xl border border-white/5">
        <div className="flex justify-between text-[11px]">
          <span className="text-white/50 uppercase">Demanda:</span>
          <span className={`font-bold ${podeVender ? 'text-white' : 'text-red-400'}`}>
            {contrato.quantidade} / {estoqueAtual} un
          </span>
        </div>
        <div className="flex justify-between text-[11px]">
          <span className="text-white/50 uppercase">Pagamento:</span>
          <span className="text-yellow-400 font-black tabular-nums">${contrato.valorTotal.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-[11px]">
          <span className="text-white/50 uppercase">Prazo:</span>
          <span className="text-white font-bold flex items-center gap-1">
            <Clock size={10} /> {contrato.prazoDias} dias
          </span>
        </div>
      </div>

      {erroServidor && (
        <div className="mb-2 rounded-xl border border-red-400/40 bg-red-500/10 px-3 py-1.5 text-[10px] text-red-300">
          {erroServidor}
        </div>
      )}

<button
  onClick={async () => {
    setErroServidor(null);
    if (isBackendOnline && activeSaveId && contrato.serverContractId) {
      if (acceptContractMutation.isPending) return;
      try {
        const res = await acceptContractMutation.mutateAsync({
          saveId: activeSaveId,
          contractId: contrato.serverContractId,
        });
        applyAuthoritativeSaveToLegacyStores(res.save, {
          updateCentralStore: (updater) => {
            useCentralStore.setState(updater);
          },
          setEconomiaSetores,
        });
        setAceito(true);
      } catch (err) {
        setErroServidor(err instanceof Error ? err.message : "Erro ao assinar contrato.");
      }
      return;
    }
    startSale(contrato);
    setAceito(true);
  }}
  disabled={!podeVender || aceito || acceptContractMutation.isPending}
  className={`w-full py-3 rounded-2xl font-bold text-xs uppercase transition-all ${
    aceito
      ? "bg-yellow-400/10 text-yellow-400 cursor-not-allowed border border-yellow-400/30"
      : podeVender 
        ? "bg-white text-black hover:bg-green-400 active:scale-95" 
        : "bg-white/5 text-white/20 cursor-not-allowed"
  }`}
>
  {aceito ? <span className="inline-flex items-center gap-1.5"><Scale size={14} aria-hidden="true" />Contrato em Vigor</span> : podeVender ? "Assinar Contrato" : "Estoque Insuficiente"}
</button>
    </div>
  );
}