/**
 * Configuração oficial de inicialização de nova partida.
 * Projetada para ser parametrizável por uma futura interface de configuração
 * de nova partida sem alterar a estrutura interna das stores ou do backend.
 */
export const DEFAULT_NEW_GAME_CONFIG = Object.freeze({
  initialDay: 1,
  initialBalance: 100000,
  initialCompanyTierKey: "empreendimento_individual",
});

export const INITIAL_COMPANY_TIER_LIMITS = Object.freeze({
  classificacaoPorteEmpresa: "Empreendimento Individual",
  quantidadeUnicoMax: 3,
  quantidadeSetoresMax: 2,
  quantidadeDiversosEdificiosMax: 3,
  quantidadeEdificiosMax: 5,
  quantidadeUnicoAtual: 0,
  quantidadeSetoresAtual: 0,
  quantidadeDiversosEdificiosAtual: 0,
  quantidadeEdificiosAtual: 0,
});

export function createNewGameConfig(overrides = {}) {
  const initialDay =
    Number.isInteger(overrides.initialDay) && overrides.initialDay >= 1
      ? overrides.initialDay
      : DEFAULT_NEW_GAME_CONFIG.initialDay;

  const initialBalance =
    typeof overrides.initialBalance === "number" &&
    Number.isFinite(overrides.initialBalance) &&
    overrides.initialBalance >= 0
      ? overrides.initialBalance
      : DEFAULT_NEW_GAME_CONFIG.initialBalance;

  const initialCompanyTierKey =
    typeof overrides.initialCompanyTierKey === "string" &&
    overrides.initialCompanyTierKey.trim().length > 0
      ? overrides.initialCompanyTierKey
      : DEFAULT_NEW_GAME_CONFIG.initialCompanyTierKey;

  return {
    initialDay,
    initialBalance,
    initialCompanyTierKey,
  };
}
