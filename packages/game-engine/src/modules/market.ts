import { MARKET_SETTLEMENT_DAYS, type MarketOrderSide } from "@domo/contracts";
import { PRODUCTS_BY_ID } from "../catalogs/index.js";
import { calculateMarketUnitPriceCents } from "../economy.js";
import { appendLedger, DomainError, type GameState, type MarketOrderState } from "../state.js";
import { canAddProductToStorage } from "./storage.js";

export function getProductMarketUnitPriceCents(
  state: Pick<GameState, "globalEconomy" | "sectors">,
  productId: string
): bigint {
  const product = PRODUCTS_BY_ID.get(productId);
  if (!product) {
    throw new DomainError("NOT_FOUND", `Unknown product "${productId}"`);
  }
  const sectorState = state.sectors[product.sector].economyState;
  return calculateMarketUnitPriceCents(
    BigInt(product.basePriceCents),
    state.globalEconomy,
    sectorState
  );
}

export interface PlaceMarketOrderParams {
  productId: string;
  side: MarketOrderSide;
  quantity: number;
  orderId: string;
}

/**
 * Places a Global Market order under official ADR-002 rules:
 * - Buy: immediate cash debit, stock delivered after 10 days (validates in-transit capacity).
 * - Sell: immediate stock deduction, cash credited after 10 days.
 */
export function placeMarketOrder(state: GameState, params: PlaceMarketOrderParams): GameState {
  const { productId, side, quantity, orderId } = params;

  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new DomainError("INVALID_INPUT", "Market order quantity must be a positive integer");
  }

  const product = PRODUCTS_BY_ID.get(productId);
  if (!product) {
    throw new DomainError("NOT_FOUND", `Unknown product "${productId}"`);
  }

  const unitPriceCents = getProductMarketUnitPriceCents(state, productId);
  if (unitPriceCents <= 0n) {
    throw new DomainError("INVALID_INPUT", `Product "${productId}" has no valid market price`);
  }

  const totalCents = unitPriceCents * BigInt(quantity);
  const newOrder: MarketOrderState = {
    id: orderId,
    side,
    productId,
    quantity,
    totalCents,
    remainingDays: MARKET_SETTLEMENT_DAYS,
    createdAtDay: state.day,
  };

  if (side === "buy") {
    if (state.balanceCents < totalCents) {
      throw new DomainError("INSUFFICIENT_BALANCE", "Insufficient balance to place buy order");
    }
    if (!canAddProductToStorage(state, productId, quantity, true)) {
      throw new DomainError(
        "STORAGE_FULL",
        `Insufficient storage capacity (including in-transit orders) for ${quantity}x ${productId}`
      );
    }

    const nextBalance = state.balanceCents - totalCents;
    return {
      ...state,
      balanceCents: nextBalance,
      marketOrders: [...state.marketOrders, newOrder],
      ledger: appendLedger(state.ledger, state.day, "market_buy", -totalCents, nextBalance, orderId),
    };
  }

  // side === "sell"
  const available = state.inventory[productId] ?? 0;
  if (available < quantity) {
    throw new DomainError("INSUFFICIENT_STOCK", `Insufficient stock for ${quantity}x ${productId}`);
  }

  const nextInventory = { ...state.inventory };
  const remaining = available - quantity;
  if (remaining > 0) {
    nextInventory[productId] = remaining;
  } else {
    delete nextInventory[productId];
  }

  return {
    ...state,
    inventory: nextInventory,
    marketOrders: [...state.marketOrders, newOrder],
  };
}

/**
 * Advances pending market orders by 1 day and settles matured buys & sells.
 */
export function settleMarketOrdersForDay(state: GameState): {
  nextState: GameState;
  deliveredBuys: MarketOrderState[];
  settledSells: MarketOrderState[];
} {
  const remainingOrders: MarketOrderState[] = [];
  const deliveredBuys: MarketOrderState[] = [];
  const settledSells: MarketOrderState[] = [];

  for (const order of state.marketOrders) {
    if (order.remainingDays > 1) {
      remainingOrders.push({ ...order, remainingDays: order.remainingDays - 1 });
    } else if (order.side === "buy") {
      deliveredBuys.push(order);
    } else {
      settledSells.push(order);
    }
  }

  const nextInventory = { ...state.inventory };
  for (const order of deliveredBuys) {
    nextInventory[order.productId] = (nextInventory[order.productId] ?? 0) + order.quantity;
  }

  let nextBalance = state.balanceCents;
  let nextLedger = state.ledger;
  for (const order of settledSells) {
    nextBalance += order.totalCents;
    nextLedger = appendLedger(
      nextLedger,
      state.day,
      "market_sell",
      order.totalCents,
      nextBalance,
      order.id
    );
  }

  return {
    nextState: {
      ...state,
      balanceCents: nextBalance,
      inventory: nextInventory,
      marketOrders: remainingOrders,
      ledger: nextLedger,
    },
    deliveredBuys,
    settledSells,
  };
}
