// Interface.jsx
import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Eye } from "lucide-react";
import { useHotkeys } from "react-hotkeys-hook";

import Notificação, { ModalFalencia } from "./notificação.jsx";
import Informations from "./components/Informations.jsx";
import Dashboard from "./components/Dashboard.jsx";
import Buttons from "./components/Buttons.jsx";
import Buy from "./components/buy.jsx";
import Day from "./components/day.jsx";
import { limparSalvo, marcarResetEmAndamento } from "./components/usePersistencia.js";
import finishGame from '../public/outrasImagens/finish.png';
import { LicenceModalBusiness } from "./components/licenseButton.jsx";
import { useCentralStore } from "./stores/useCentralStore";
import { useUiStore } from "./stores/uiStore";
import { gameApi } from "./services/gameApi";
import { ContemplationHud } from "./components/ContemplationHud";
import { SaleFloatLayer } from "./components/SaleFloatLayer";

const Events = lazy(() => import("./components/events.jsx"));
const Offers = lazy(() => import("./components/Offers.jsx"));
const EconomyGlobal = lazy(() => import("./components/EconomyGlobal.jsx"));
const InputName = lazy(() => import("./components/inputName.jsx"));
const RaffledBuildings = lazy(() => import("./components/RaffledBuildings.jsx"));
const TaxesYear = lazy(() => import("./components/TaxesYear.jsx").then(m => ({ default: m.TaxesYear })));
const ModalAlert = lazy(() => import("./components/ModalAlert.jsx"));
const PatrimonioInterface = lazy(() => import("./components/PatrimonioInterface.jsx"));
const NewStage = lazy(() => import("./components/NewStage.jsx"));
const ModalPerson = lazy(() => import("./components/ModalPerson.jsx"));
const ModalInfo = lazy(() => import("./components/ModalInfo.jsx"));
const ModalExcesso = lazy(() => import("./components/ModalExcesso.jsx"));
const SidebarFinancas = lazy(() => import("./components/SidebarFinancas.jsx"));
const Mapworld = lazy(() => import("./components/MapWorld.jsx"));

const IconToggle = ({ aberto, horizontal = false }) => (
  <svg
    width="14" height="14" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="2.5"
    strokeLinecap="round" strokeLinejoin="round"
    style={{
      transform: horizontal
        ? aberto ? 'rotate(180deg)' : 'rotate(0deg)'
        : aberto ? 'rotate(270deg)' : 'rotate(90deg)',
      transition: 'transform 0.25s ease',
    }}
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
)

function Interface() {
  const vision = useCentralStore((s) => s.vision?.visionAtual ?? "dashboard");
  const algumModalAberto = useCentralStore((s) => s.algumModalAberto);
  const contemplationMode = useUiStore((s) => s.contemplationMode);
  const setContemplationMode = useUiStore((s) => s.setContemplationMode);
  const toggleContemplationMode = useUiStore((s) => s.toggleContemplationMode);

  const [modalFalenciaOpen, setModalFalenciaOpen] = useState(false);

  const [sidebarEsqAberta, setSidebarEsqAberta] = useState(true);
  const [dashboardAberto, setDashboardAberto]   = useState(true);
  const [sidebarDirAberta, setSidebarDirAberta] = useState(true);

  const panelsBeforeContemplationRef = useRef({
    sidebarEsqAberta: true,
    dashboardAberto: true,
    sidebarDirAberta: true,
  });
  const wasContemplatingRef = useRef(false);

  useEffect(() => {
    if (contemplationMode && !wasContemplatingRef.current) {
      panelsBeforeContemplationRef.current = {
        sidebarEsqAberta,
        dashboardAberto,
        sidebarDirAberta,
      };
      setSidebarEsqAberta(false);
      setDashboardAberto(false);
      setSidebarDirAberta(false);
    } else if (!contemplationMode && wasContemplatingRef.current) {
      const prev = panelsBeforeContemplationRef.current;
      setSidebarEsqAberta(prev.sidebarEsqAberta);
      setDashboardAberto(prev.dashboardAberto);
      setSidebarDirAberta(prev.sidebarDirAberta);
    }
    wasContemplatingRef.current = contemplationMode;
  }, [contemplationMode]);

  useHotkeys(
    "c",
    () => {
      if (modalFalenciaOpen || algumModalAberto?.()) return;
      toggleContemplationMode();
    },
    { enableOnTags: [] }
  );

  useHotkeys(
    "escape",
    () => {
      if (contemplationMode) setContemplationMode(false);
    },
    { enableOnTags: [] }
  );

  const TOP_H = 64;

  // 🛡️ Falência: marca reset → recria save no backend (se online) → limpa → recarrega
  const handleConfirmarFalencia = async () => {
    marcarResetEmAndamento();
    const { backendStatus, activeSaveId, setActiveSaveId } = useUiStore.getState();
    if (backendStatus === "online" && activeSaveId) {
      try {
        await gameApi.deleteSave(activeSaveId);
        const fresh = await gameApi.createSave({ companyName: "Nova Empresa" });
        setActiveSaveId(fresh.id);
      } catch {
        setActiveSaveId(null);
      }
    }
    limparSalvo();
    setTimeout(() => {
      window.location.reload();
    }, 600);
  };

  return (
    <Suspense fallback={<div className="w-screen h-screen bg-gray-900" />}>

      <div style={{ position: 'fixed', inset: 0, zIndex: 'var(--z-base)' }}>
        <Mapworld />
      </div>

      {modalFalenciaOpen && (
        <ModalFalencia
          onConfirmar={handleConfirmarFalencia}
          onCancelar={() => setModalFalenciaOpen(false)}
        />
      )}
      <NewStage />
      <ModalExcesso />
      <InputName />
      <Offers />
      <Events />
      <Notificação />
      <ModalAlert />
      <ModalPerson />
      <ModalInfo />

      <ContemplationHud />
      <SaleFloatLayer />

      <div
        style={{
          position: 'fixed',
          top: 0, left: 0, right: 0,
          height: TOP_H,
          zIndex: 'var(--z-topbar)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 12px',
          background: 'linear-gradient(180deg, rgb(var(--surface-panel) / 0.97) 0%, rgb(var(--surface-panel) / 0.85) 100%)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgb(var(--brand-vivid) / 0.3)',
          boxShadow: '0 2px 20px rgba(0,0,0,0.5)',
          transform: contemplationMode ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 0, 0)',
          opacity: contemplationMode ? 0 : 1,
          pointerEvents: contemplationMode ? 'none' : 'auto',
          transition: 'transform 0.32s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.24s ease',
        }}
      >
        <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
          <Informations />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Day />
          <TaxesYear />
          <EconomyGlobal />
          <RaffledBuildings />
          <LicenceModalBusiness />

          <button
            className="h-[50px] relative aspect-square bg-accent rounded-[10px] flex items-center justify-center"
            onClick={() => setModalFalenciaOpen(true)}
            data-tooltip-content="Declarar falência"
            style={{
              background: 'rgb(var(--state-danger))',
              borderRadius: 8,
              border: 'none',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'transform 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            <img className="h-[70%] aspect-square" src={finishGame} alt="Falência" />
          </button>

          <button
            className="font-display"
            onClick={() => setDashboardAberto(v => !v)}
            title={dashboardAberto ? 'Ocultar painel' : 'Mostrar painel'}
            style={{
              background: dashboardAberto ? 'linear-gradient(135deg, rgb(var(--brand-shell)), rgb(var(--accent-strong)))' : 'rgb(var(--border-subtle) / 0.1)',
              border: dashboardAberto ? '1px solid rgb(var(--accent-lavender) / 0.4)' : '1px solid rgb(var(--border-subtle) / 0.15)',
              borderRadius: 8,
              padding: '6px 10px',
              cursor: 'pointer',
              color: 'rgb(var(--text-primary))',
              display: 'flex', alignItems: 'center', gap: 5,
              fontSize: 11, fontWeight: 700,
              letterSpacing: '.06em',
              transition: 'all 0.2s',
            }}
          >
            <IconToggle aberto={dashboardAberto} horizontal />
            Painel
          </button>

          <button
            className="font-display"
            onClick={() => setSidebarDirAberta(v => !v)}
            title={sidebarDirAberta ? 'Ocultar sidebar direita' : 'Mostrar sidebar direita'}
            style={{
              background: sidebarDirAberta ? 'linear-gradient(135deg, rgb(var(--brand-shell)), rgb(var(--accent-strong)))' : 'rgb(var(--border-subtle) / 0.1)',
              border: sidebarDirAberta ? '1px solid rgb(var(--accent-lavender) / 0.4)' : '1px solid rgb(var(--border-subtle) / 0.15)',
              borderRadius: 8,
              padding: '6px 10px',
              cursor: 'pointer',
              color: 'rgb(var(--text-primary))',
              display: 'flex', alignItems: 'center', gap: 5,
              fontSize: 11, fontWeight: 700,
              letterSpacing: '.06em',
              transition: 'all 0.2s',
            }}
          >
            <IconToggle aberto={sidebarDirAberta} />
            Dados
          </button>

          <button
            type="button"
            className="font-display focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            onClick={toggleContemplationMode}
            aria-label="Modo contemplação"
            aria-pressed={contemplationMode}
            title="Modo contemplação (C)"
            style={{
              background: contemplationMode ? 'linear-gradient(135deg, rgb(var(--brand-shell)), rgb(var(--accent-strong)))' : 'rgb(var(--border-subtle) / 0.1)',
              border: contemplationMode ? '1px solid rgb(var(--accent-lavender) / 0.4)' : '1px solid rgb(var(--border-subtle) / 0.15)',
              borderRadius: 8,
              padding: '6px 10px',
              cursor: 'pointer',
              color: 'rgb(var(--text-primary))',
              display: 'flex', alignItems: 'center', gap: 5,
              fontSize: 11, fontWeight: 700,
              letterSpacing: '.06em',
              transition: 'background 0.2s, border-color 0.2s',
            }}
          >
            <Eye size={13} aria-hidden="true" />
            Mapa
          </button>

          <Buttons />
        </div>
      </div>

      <div
        style={{
          position: 'fixed',
          top: TOP_H, left: 0, bottom: 0,
          width: '20vw',
          zIndex: 'var(--z-sidebar)',
          overflow: 'hidden',
          transform: sidebarEsqAberta ? 'translate3d(0, 0, 0)' : 'translate3d(-100%, 0, 0)',
          pointerEvents: sidebarEsqAberta ? 'auto' : 'none',
          willChange: 'transform',
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <div
          style={{
            width: '20vw',
            height: '100%',
            background: 'rgba(30, 8, 60, 0.55)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            borderRight: '1px solid rgb(var(--brand-vivid) / 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Buy />
        </div>
      </div>

      <button
        type="button"
        aria-label={sidebarEsqAberta ? 'Ocultar sidebar esquerda' : 'Mostrar sidebar esquerda'}
        onClick={() => setSidebarEsqAberta(v => !v)}
        title={sidebarEsqAberta ? 'Ocultar sidebar' : 'Mostrar sidebar'}
        style={{
          position: 'fixed',
          top: '50%',
          left: 0,
          transform: sidebarEsqAberta ? 'translate3d(calc(20vw - 1px), -50%, 0)' : 'translate3d(0, -50%, 0)',
          opacity: contemplationMode ? 0 : 1,
          pointerEvents: contemplationMode ? 'none' : 'auto',
          zIndex: 'var(--z-sidebar)',
          background: 'linear-gradient(135deg, rgb(var(--brand-shell)), rgb(var(--accent-strong)))',
          border: '1px solid rgb(var(--accent-lavender) / 0.35)',
          borderLeft: sidebarEsqAberta ? 'none' : '1px solid rgb(var(--accent-lavender) / 0.35)',
          borderRadius: '0 8px 8px 0',
          width: 20,
          height: 60,
          cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'rgb(var(--text-primary) / 0.7)',
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease',
          boxShadow: '2px 0 12px rgba(0,0,0,0.3)',
        }}
      >
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
          style={{ transform: sidebarEsqAberta ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.25s' }}
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      <div
        style={{
          position: 'fixed',
          top: TOP_H + 8,
          left: sidebarEsqAberta ? 'calc(20vw + 8px)' : 8,
          right: sidebarDirAberta ? 'calc(20vw + 8px)' : 8,
          bottom: 8,
          zIndex: 'var(--z-panel)',
          borderRadius: 20,
          overflow: 'hidden',
          transition: 'left 0.3s cubic-bezier(0.4,0,0.2,1), right 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.25s ease, transform 0.28s cubic-bezier(0.4,0,0.2,1)',
          opacity: dashboardAberto ? 1 : 0,
          pointerEvents: dashboardAberto ? 'auto' : 'none',
          transform: dashboardAberto ? 'scale(1)' : 'scale(0.97)',
          transformOrigin: 'top center',
          background: 'linear-gradient(to bottom, rgb(var(--accent-strong)), rgb(var(--surface-panel)))',
          boxShadow: '0 8px 40px rgba(0,0,0,0.6)',
        }}
      >
        {vision === "financas" ? <PatrimonioInterface /> : <Dashboard />}
      </div>

      <div
        style={{
          position: 'fixed',
          top: TOP_H, right: 0, bottom: 0,
          width: '20vw',
          zIndex: 'var(--z-sidebar)',
          overflow: 'hidden',
          transform: sidebarDirAberta ? 'translate3d(0, 0, 0)' : 'translate3d(100%, 0, 0)',
          pointerEvents: sidebarDirAberta ? 'auto' : 'none',
          willChange: 'transform',
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <div
          style={{
            width: '20vw',
            height: '100%',
            background: 'rgba(20, 6, 50, 0.65)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            borderLeft: '1px solid rgb(var(--brand-vivid) / 0.2)',
            paddingTop: 30,
            overflow: 'hidden',
          }}
        >
          <SidebarFinancas />
        </div>
      </div>

      <button
        type="button"
        aria-label={sidebarDirAberta ? 'Ocultar dados' : 'Mostrar dados'}
        onClick={() => setSidebarDirAberta(v => !v)}
        title={sidebarDirAberta ? 'Ocultar dados' : 'Mostrar dados'}
        style={{
          position: 'fixed',
          top: '50%',
          right: 0,
          transform: sidebarDirAberta ? 'translate3d(calc(-20vw + 1px), -50%, 0)' : 'translate3d(0, -50%, 0)',
          opacity: contemplationMode ? 0 : 1,
          pointerEvents: contemplationMode ? 'none' : 'auto',
          zIndex: 'var(--z-sidebar)',
          background: 'linear-gradient(135deg, rgb(var(--brand-shell)), rgb(var(--accent-strong)))',
          border: '1px solid rgb(var(--accent-lavender) / 0.35)',
          borderRadius: '8px 0 0 8px',
          width: 20,
          height: 60,
          cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'rgb(var(--text-primary) / 0.7)',
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease',
          boxShadow: '-2px 0 12px rgba(0,0,0,0.3)',
        }}
      >
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
          style={{ transform: sidebarDirAberta ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.25s' }}
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

    </Suspense>
  )
}

export default Interface