import crypto from "node:crypto";
import type { GameState } from "@domo/game-engine";
import {
  NotFoundError,
  VersionConflictError,
  type SaveListItem,
  type SaveRepository,
  type StoredSave,
  type TransactionOutcome,
} from "./saveRepository.js";

function cloneSave(save: StoredSave): StoredSave {
  return {
    id: save.id,
    userId: save.userId,
    version: save.version,
    createdAt: new Date(save.createdAt.getTime()),
    updatedAt: new Date(save.updatedAt.getTime()),
    state: structuredClone(save.state),
  };
}

/**
 * Transactional in-memory repository enforcing optimistic locking and
 * atomic rollback semantics for fast deterministic API integration tests
 * and local non-DB execution.
 */
export class InMemorySaveRepository implements SaveRepository {
  private readonly store = new Map<string, StoredSave>();

  async create(params: { userId: string; state: GameState }): Promise<StoredSave> {
    const now = new Date();
    const save: StoredSave = {
      id: crypto.randomUUID(),
      userId: params.userId,
      version: 1,
      createdAt: now,
      updatedAt: now,
      state: structuredClone(params.state),
    };
    this.store.set(save.id, save);
    return cloneSave(save);
  }

  async findById(saveId: string): Promise<StoredSave | null> {
    const existing = this.store.get(saveId);
    return existing ? cloneSave(existing) : null;
  }

  async listByUser(userId: string): Promise<SaveListItem[]> {
    const items: SaveListItem[] = [];
    for (const save of this.store.values()) {
      if (save.userId !== userId) continue;
      items.push({
        id: save.id,
        userId: save.userId,
        companyName: save.state.companyName,
        day: save.state.day,
        balanceCents: save.state.balanceCents,
        companyTierKey: save.state.companyTierKey,
        isBankrupt: save.state.isBankrupt,
        version: save.version,
        createdAt: new Date(save.createdAt.getTime()),
        updatedAt: new Date(save.updatedAt.getTime()),
      });
    }
    return items.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async delete(saveId: string): Promise<boolean> {
    return this.store.delete(saveId);
  }

  async runTransaction<T>(
    saveId: string,
    expectedVersion: number | undefined,
    updater: (current: StoredSave) => TransactionOutcome<T>
  ): Promise<{ save: StoredSave; result: T }> {
    const existing = this.store.get(saveId);
    if (!existing) {
      throw new NotFoundError(`Save "${saveId}" not found`);
    }

    if (expectedVersion !== undefined && existing.version !== expectedVersion) {
      throw new VersionConflictError(expectedVersion, existing.version);
    }

    const snapshot = cloneSave(existing);
    const outcome = updater(snapshot);

    if (outcome.skipPersist) {
      return {
        save: cloneSave(existing),
        result: outcome.result,
      };
    }

    const updated: StoredSave = {
      id: existing.id,
      userId: existing.userId,
      version: existing.version + 1,
      createdAt: new Date(existing.createdAt.getTime()),
      updatedAt: new Date(),
      state: structuredClone(outcome.nextState),
    };
    this.store.set(saveId, updated);

    return {
      save: cloneSave(updated),
      result: outcome.result,
    };
  }
}
