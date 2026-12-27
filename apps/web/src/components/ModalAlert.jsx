import React from "react";
import { useCentralStore } from "../stores/useCentralStore";
import { Button, Modal } from "./ui";

const ModalAlert = () => {
  const modalData = useCentralStore((s) => s.modalAlert);
  const atualizarDados = useCentralStore((s) => s.atualizarDados);

  const fecharModalAlert = () => {
    atualizarDados("modalAlert", { ...modalData, estadoModal: false });
  };

  const { estadoModal, head, content } = modalData;

  return (
    <Modal
      open={Boolean(estadoModal)}
      onClose={fecharModalAlert}
      title={head}
      size="md"
      backdropClassName="bg-black/70"
      panelClassName="min-h-[25vh] w-[min(92vw,40vw)]"
      footer={
        <Button variant="cta" size="md" onClick={fecharModalAlert} className="rounded-[40px] px-5">
          Entendido
        </Button>
      }
    >
      <p className="text-start text-fg-primary/70 text-[20px] pt-2 font-light leading-relaxed">
        {content}
      </p>
    </Modal>
  );
};

export default ModalAlert;