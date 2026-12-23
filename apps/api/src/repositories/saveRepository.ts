import type { GameState } from "@domo/game-engine";

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

export class VersionConflictError extends Error {
  readonly expectedVersion: number;
  readonly actualVersion: number;

  constructor(expectedVersion: number, actualVersion: number) {
    super(
      `Version conflict: expected version ${expectedVersion}, but current version is ${actualVersion}`
    );
    this.name = "VersionConflictError";
    this.expectedVersion = expectedVersion;
    this.actualVersion = actualVersion;
  }
}

export interface StoredSave {
  id: string;
  userId: string;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  state: GameState;
}

export interface SaveListItem {
  id: string;
  userId: string;
  companyName: string;
  day: number;
  balanceCents: bigint;
  companyTierKey: string;
  isBankrupt: boolean;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TransactionOutcome<T> {
  nextState: GameState;
  result: T;
  skipPersist?: boolean;
}

export interface SaveRepository {
  create(params: { userId: string; state: GameState }): Promise<StoredSave>;
  findById(saveId: string): Promise<StoredSave | null>;
  listByUser(userId: string): Promise<SaveListItem[]>;
  delete(saveId: string): Promise<boolean>;
  runTransaction<T>(
    saveId: string,
    expectedVersion: number | undefined,
    updater: (current: StoredSave) => TransactionOutcome<T>
  ): Promise<{ save: StoredSave; result: T }>;
}
