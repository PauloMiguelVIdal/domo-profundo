export interface SaleCreditedPayload {
  amount: number;
  origin?: { x: number; y: number };
}

export interface BuildingSpawnedPayload {
  buildingId: string;
  sector?: string;
  isUpgrade?: boolean;
}

export interface DayTurnedPayload {
  day: number;
}

export interface VisualEffectPayloads {
  "sale:credited": SaleCreditedPayload;
  "building:spawned": BuildingSpawnedPayload;
  "day:turned": DayTurnedPayload;
  "day:request-advance": undefined;
}

export type VisualEffectType = keyof VisualEffectPayloads;

type EffectHandler<K extends VisualEffectType> = (payload: VisualEffectPayloads[K]) => void;

const listeners = new Map<VisualEffectType, Set<EffectHandler<VisualEffectType>>>();

export function emitVisualEffect<K extends VisualEffectType>(
  type: K,
  payload: VisualEffectPayloads[K]
): void {
  const bucket = listeners.get(type);
  if (!bucket || bucket.size === 0) return;
  bucket.forEach((handler) => {
    try {
      (handler as EffectHandler<K>)(payload);
    } catch {
      // Visual effects must never interrupt gameplay execution.
    }
  });
}

export function subscribeVisualEffect<K extends VisualEffectType>(
  type: K,
  handler: EffectHandler<K>
): () => void {
  let bucket = listeners.get(type);
  if (!bucket) {
    bucket = new Set();
    listeners.set(type, bucket);
  }
  const typedHandler = handler as EffectHandler<VisualEffectType>;
  bucket.add(typedHandler);
  return () => {
    bucket?.delete(typedHandler);
    if (bucket && bucket.size === 0) {
      listeners.delete(type);
    }
  };
}
