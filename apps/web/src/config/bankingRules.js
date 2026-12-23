/**
 * Regras oficiais centralizadas de limite de crédito bancário (ADR-002).
 * Limite proporcional ao patrimônio da empresa: 0,1x (baixo) até 0,3x (alto).
 */
export const CREDIT_LIMIT_MULTIPLIERS = Object.freeze({
  baixo: 0.1,
  medio: 0.2,
  alto: 0.3,
});

const PATRIMONIO_MILESTONES = [
  100000,
  500000,
  1000000,
  5000000,
  10000000,
  50000000,
  100000000,
];

export function getCreditLimitMultiplier(nivelEmprestimo) {
  return CREDIT_LIMIT_MULTIPLIERS[nivelEmprestimo] ?? CREDIT_LIMIT_MULTIPLIERS.baixo;
}

export function calcularLimiteCredito(patrimonio, nivelEmprestimo) {
  const basePatrimonio =
    typeof patrimonio === "number" && Number.isFinite(patrimonio) && patrimonio > 0
      ? patrimonio
      : 0;
  return Math.round(basePatrimonio * getCreditLimitMultiplier(nivelEmprestimo));
}

export function calcularProximoLimiteCredito(patrimonioAtual, nivelEmprestimo) {
  const atual =
    typeof patrimonioAtual === "number" && Number.isFinite(patrimonioAtual) && patrimonioAtual > 0
      ? patrimonioAtual
      : 0;
  const nextMilestone =
    PATRIMONIO_MILESTONES.find((m) => atual < m) ?? Math.ceil((atual * 1.5) / 1000000) * 1000000;

  return {
    patrimonioNecessario: nextMilestone,
    novoLimite: calcularLimiteCredito(nextMilestone, nivelEmprestimo),
  };
}
