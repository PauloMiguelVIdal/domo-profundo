import { useEffect, useContext, useRef } from "react";
import { DadosEconomyGlobalContext } from "../dadosEconomyGlobal";
import { useCentralStore } from "../stores/useCentralStore";
import { selectIsOfflineMode, useUiStore } from "../stores/uiStore";
import {
  EDIFICIOS_BASE_ESTATICOS
} from "../stores/dadosEstáticos";

export default function Converter() {
  const { economiaSetores, atualizarEco } = useContext(DadosEconomyGlobalContext);

  const dia = useCentralStore((s) => s.dia);
  const edificiosBase = useCentralStore((s) => s.edificiosBase);
  const isOfflineMode = useUiStore(selectIsOfflineMode);
  const convertedRef = useRef(false);

  const lojas = ["terrenos", "lojasP", "lojasM", "lojasG"];

  useEffect(() => {
    if (!isOfflineMode || dia !== 270) return;
    if (convertedRef.current || economiaSetores?.stage2Converted) return;
    convertedRef.current = true;

    let patrimonio = 0;

    lojas.forEach((loja) => {
      const dadosDin = edificiosBase[loja];
      const dadosEst = EDIFICIOS_BASE_ESTATICOS[loja];

      if (!dadosDin || !dadosEst) return;

      const quantidade = dadosDin.quantidade;
      const precoConstrucao = dadosDin.preçoConstrução;

      // Agora vem do estático
      const terrenosNec = dadosEst.quantidadeNecTerreno;

      // Terreno vem do dinâmico (preço atual)
      const custoTerreno = edificiosBase.terrenos.preçoConstrução;

      const custoTotal =
        quantidade * precoConstrucao +
        quantidade * terrenosNec * custoTerreno;

      patrimonio += custoTotal;
    });

    atualizarEco("saldo", economiaSetores.saldo + patrimonio);
    atualizarEco("stage2Converted", true);

    console.log("Patrimônio convertido:", patrimonio);
  }, [isOfflineMode, dia]);
}