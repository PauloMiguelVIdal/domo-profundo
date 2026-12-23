import type { NewGameConfig } from "@domo/contracts";

export interface NewGameOptions {
  initialDay: number;
  initialBalanceCents: bigint;
  initialCompanyTierKey: string;
}

/**
 * Official New Game defaults (ADR-002):
 * - Day 1
 * - R$ 100.000,00 (10_000_000 cents)
 * - Empreendimento Individual (lowest tier)
 */
export const DEFAULT_NEW_GAME_OPTIONS: Readonly<NewGameOptions> = Object.freeze({
  initialDay: 1,
  initialBalanceCents: 10_000_000n,
  initialCompanyTierKey: "empreendimento_individual",
});

export function resolveNewGameOptions(
  overrides: Partial<NewGameOptions> = {}
): NewGameOptions {
  const initialDay =
    overrides.initialDay !== undefined &&
    Number.isInteger(overrides.initialDay) &&
    overrides.initialDay >= 1
      ? overrides.initialDay
      : DEFAULT_NEW_GAME_OPTIONS.initialDay;

  const initialBalanceCents =
    overrides.initialBalanceCents !== undefined && overrides.initialBalanceCents >= 0n
      ? overrides.initialBalanceCents
      : DEFAULT_NEW_GAME_OPTIONS.initialBalanceCents;

  const initialCompanyTierKey =
    overrides.initialCompanyTierKey !== undefined &&
    overrides.initialCompanyTierKey.trim().length > 0
      ? overrides.initialCompanyTierKey
      : DEFAULT_NEW_GAME_OPTIONS.initialCompanyTierKey;

  return {
    initialDay,
    initialBalanceCents,
    initialCompanyTierKey,
  };
}

export function toNewGameConfigDto(options: NewGameOptions = DEFAULT_NEW_GAME_OPTIONS): NewGameConfig {
  return {
    initialDay: options.initialDay,
    initialBalanceCents: options.initialBalanceCents.toString(),
    initialCompanyTierKey: options.initialCompanyTierKey,
  };
}
