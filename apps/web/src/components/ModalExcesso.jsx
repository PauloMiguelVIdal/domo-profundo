import { useGame } from "../components/GameContext";
import { useCentralStore } from "../stores/useCentralStore";
import { Button, Modal, Money } from "./ui";

export default function ModalExcesso() {
  const { resolveProductionOverflowBySelling, processProductions } = useGame();
  const modalExcesso = useCentralStore((s) => s.modalExcesso);
  const atualizarDados = useCentralStore((s) => s.atualizarDados);

  const venderExcesso = () => {
    processProductions();
    resolveProductionOverflowBySelling(modalExcesso.overflows);

    atualizarDados("modalExcesso", {
      ...modalExcesso,
      estadoModal: false,
      confirmarAvanco: true,
    });
  };

  const fecharModalExcesso = () => {
    atualizarDados("modalExcesso", { ...modalExcesso, estadoModal: false });
  };

  return (
    <Modal
      open={Boolean(modalExcesso.estadoModal)}
      onClose={fecharModalExcesso}
      title={modalExcesso.head}
      size="md"
      backdropClassName="bg-black/90 select-none"
      panelClassName="w-[min(92vw,45vw)] min-h-[36vh]"
      footer={
        <>
          <Button variant="ghost" size="md" onClick={fecharModalExcesso} className="rounded-[40px] px-5">
            Entendido
          </Button>
          <Button variant="cta" size="md" onClick={venderExcesso} className="rounded-[40px] px-6">
            Vender excesso
          </Button>
        </>
      }
    >
      <div className="w-full h-[4px] bg-gradient-to-l from-laranja to-roxo rounded-[5px] mb-4" />

      <p className="text-fg-primary/70 text-[18px] font-light leading-relaxed">
        {modalExcesso.content}
      </p>

      <div className="text-fg-primary mt-4 space-y-1.5">
        <p>
          Excesso de produção:{" "}
          <span className="font-bold tabular-nums">
            {modalExcesso.quantidadeExcesso}
          </span>
        </p>
        <p>
          Oferta:{" "}
          <Money
            value={Number(modalExcesso.ofertaExcesso) || 0}
            className="font-bold text-laranja"
          />
        </p>
      </div>
    </Modal>
  );
}
