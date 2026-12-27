import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Badge, BankBadgeIcon, Button, Modal, Money, SectorIcon, Stepper, StorageCategoryIcon, formatMoney } from "../components/ui";

describe("components/ui/Money", () => {
  it("formats zero, -0 and non-finite values consistently in R$", () => {
    expect(formatMoney(0)).toBe("R$ 0");
    expect(formatMoney(-0)).toBe("R$ 0");
    expect(formatMoney(NaN)).toBe("R$ 0");
    expect(formatMoney(Infinity)).toBe("R$ 0");
    expect(formatMoney(-Infinity)).toBe("R$ 0");
    expect(formatMoney(0, { compact: true })).toBe("R$ 0");
    expect(formatMoney(0, { showSign: true })).toBe("R$ 0");
  });

  it("formats positive and negative numbers with sign before R$", () => {
    expect(formatMoney(1250)).toBe("R$ 1.250");
    expect(formatMoney(1234.5, { decimals: 2 })).toBe("R$ 1.234,50");
    expect(formatMoney(-1250)).toBe("-R$ 1.250");
    expect(formatMoney(1250, { showSign: true })).toBe("+R$ 1.250");
    expect(formatMoney(-1250, { showSign: true })).toBe("-R$ 1.250");
  });

  it("formats compact suffixes K, M, B, T and negatives", () => {
    expect(formatMoney(1500, { compact: true })).toBe("R$ 1,5K");
    expect(formatMoney(100000, { compact: true })).toBe("R$ 100K");
    expect(formatMoney(2500000, { compact: true })).toBe("R$ 2,5M");
    expect(formatMoney(1200000000, { compact: true })).toBe("R$ 1,2B");
    expect(formatMoney(3000000000000, { compact: true })).toBe("R$ 3T");
    expect(formatMoney(-1500, { compact: true })).toBe("-R$ 1,5K");
  });

  it("renders Money with tabular-nums and semantic color classes when colored", () => {
    const pos = renderToStaticMarkup(<Money value={500} colored />);
    const neg = renderToStaticMarkup(<Money value={-500} colored />);
    const zero = renderToStaticMarkup(<Money value={0} colored />);

    expect(pos).toContain("tabular-nums");
    expect(pos).toContain("text-money-pos");
    expect(pos).toContain("R$ 500");

    expect(neg).toContain("text-money-neg-soft");
    expect(neg).toContain("-R$ 500");

    expect(zero).toContain("text-fg-secondary");
    expect(zero).toContain("R$ 0");
  });
});

describe("components/ui/Button", () => {
  it("renders default type='button', focus-visible ring and all 5 variants", () => {
    const cta = renderToStaticMarkup(<Button variant="cta">Comprar</Button>);
    const shell = renderToStaticMarkup(<Button variant="shell">Menu</Button>);
    const contrast = renderToStaticMarkup(<Button variant="contrast">Iniciar</Button>);
    const ghost = renderToStaticMarkup(<Button variant="ghost">Cancelar</Button>);
    const destructive = renderToStaticMarkup(<Button variant="destructive">Excluir</Button>);

    expect(cta).toContain('type="button"');
    expect(cta).toContain("focus-visible:ring-2");
    expect(cta).toContain("bg-accent");
    expect(shell).toContain("bg-surface-panel");
    expect(contrast).toContain("bg-white");
    expect(ghost).toContain("bg-white/5");
    expect(destructive).toContain("bg-state-danger/20");
  });

  it("preserves disabled and aria-label attributes", () => {
    const html = renderToStaticMarkup(
      <Button disabled aria-label="Fechar janela" size="icon">
        X
      </Button>
    );
    expect(html).toContain("disabled");
    expect(html).toContain('aria-label="Fechar janela"');
  });
});

describe("components/ui/Modal", () => {
  it("renders nothing when open is false", () => {
    const html = renderToStaticMarkup(
      <Modal open={false} title="Aviso">
        Conteúdo
      </Modal>
    );
    expect(html).toBe("");
  });

  it("renders accessible dialog markup when open is true", () => {
    const html = renderToStaticMarkup(
      <Modal
        open={true}
        onClose={() => {}}
        title="Título do Modal"
        footer={<button type="button">OK</button>}
      >
        Corpo do diálogo
      </Modal>
    );

    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain("aria-labelledby=");
    expect(html).toContain('aria-label="Fechar"');
    expect(html).toContain("Título do Modal");
    expect(html).toContain("Corpo do diálogo");
    expect(html).toContain("OK");
  });
});

describe("components/ui/Stepper", () => {
  const noop = () => {};

  it("renders compact mode with tooltipPrefix, aria-labels and disabled min button", () => {
    const html = renderToStaticMarkup(
      <Stepper
        size="compact"
        value={1}
        min={1}
        max={5}
        onDecrement={noop}
        onIncrement={noop}
        tooltipPrefix="terreno"
      />
    );

    expect(html).toContain('data-tooltip-id="terreno-diminuir"');
    expect(html).toContain('data-tooltip-id="terreno-quantidade"');
    expect(html).toContain('data-tooltip-id="terreno-aumentar"');
    expect(html).toContain('aria-label="Diminuir quantidade"');
    expect(html).toContain('aria-label="Aumentar quantidade"');
    expect(html).toContain("tabular-nums");
    expect(html).toContain("disabled");
  });

  it("renders editable md mode with maxLabel and lg mode with subLabel", () => {
    const md = renderToStaticMarkup(
      <Stepper
        size="md"
        editable
        value={3}
        min={1}
        max={10}
        onDecrement={noop}
        onIncrement={noop}
        onChange={noop}
        onMax={noop}
        maxLabel="Máximo: 10"
      />
    );
    expect(md).toContain('type="number"');
    expect(md).toContain('aria-label="Quantidade"');
    expect(md).toContain("Máximo: 10");

    const lg = renderToStaticMarkup(
      <Stepper
        size="lg"
        value={5}
        min={1}
        max={5}
        onDecrement={noop}
        onIncrement={noop}
        subLabel="Disponível: 5"
      />
    );
    expect(lg).toContain("Disponível: 5");
    expect(lg).toContain("tabular-nums");
    expect(lg).toContain("disabled");
  });
});

describe("components/ui/Badge", () => {
  it("renders semantic variants with minimum 10px font floor and optional tabular-nums", () => {
    const html = renderToStaticMarkup(
      <Badge variant="positive" tabular>
        +12,5%
      </Badge>
    );
    expect(html).toContain("text-money-pos");
    expect(html).toContain("text-[10px]");
    expect(html).toContain("tabular-nums");
    expect(html).toContain("+12,5%");
  });
});

describe("components/ui/DomainIcons", () => {
  it("renders Lucide SVG icons with aria-hidden and safe fallbacks", () => {
    const storageKnown = renderToStaticMarkup(<StorageCategoryIcon category="agrícolas secos" />);
    const storageUnknown = renderToStaticMarkup(<StorageCategoryIcon category="desconhecida" />);
    const bankKnown = renderToStaticMarkup(<BankBadgeIcon iconKey="sprout" />);
    const bankUnknown = renderToStaticMarkup(<BankBadgeIcon iconKey="legado" />);
    const sectorKnown = renderToStaticMarkup(<SectorIcon sector="tecnologia" />);
    const sectorUnknown = renderToStaticMarkup(<SectorIcon sector="outro" />);

    for (const html of [storageKnown, storageUnknown, bankKnown, bankUnknown, sectorKnown, sectorUnknown]) {
      expect(html).toContain("<svg");
      expect(html).toContain('aria-hidden="true"');
    }
  });
});
