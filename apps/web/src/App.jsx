import React, { useRef, useState, useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import Interface from "./interface";
import { DadosEconomyGlobalProvider } from "./dadosEconomyGlobal";
import { BackendSyncBridge } from "./components/BackendSyncBridge";
import { queryClient } from "./lib/queryClient";
import telaCheia from "../public/outrasImagens/tela cheia.png";
import reduzirTela from "../public/outrasImagens/reduzir tela.png";
import { GameProvider } from "./components/GameContext";
import { PipelineProvider } from "./components/PipelineContext";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
);





function App() {

  
  const containerRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  // Detecta mudanças no fullscreen e atualiza o estado
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
      <DadosEconomyGlobalProvider>
        <BackendSyncBridge />
        <GameProvider>
          <PipelineProvider>

            <div
              ref={containerRef}
              className="h-[100vh] w-[100vw] relative bg-gray-900"
            >
              {/* Seu jogo */}
              <Interface />

              {/* Botão de Tela Cheia (após Interface para ficar acima da Topbar e abaixo de modais) */}
              <button
                onClick={toggleFullscreen}
                className="absolute top-2 right-5 z-topbar"
              >
                <img
                  className="w-[30px] h-[30px]"
                  src={isFullscreen ? reduzirTela : telaCheia}
                  alt={isFullscreen ? "Sair da Tela Cheia" : "Tela Cheia"}
                />
              </button>
            </div>
          </PipelineProvider>
        </GameProvider>
      </DadosEconomyGlobalProvider>
      </QueryClientProvider>
    </MotionConfig>
  );
}

export default App;
