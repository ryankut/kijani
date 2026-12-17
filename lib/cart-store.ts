"use client";

import { useSyncExternalStore } from "react";

export type CartItem = { variantId: string; quantity: number };

const KEY = "kijani-cart";
const MAX_QTY = 10;
const EMPTY: CartItem[] = [];

let snapshot: CartItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function isItem(x: unknown): x is CartItem {
  const i = x as CartItem;
  return typeof x === "object" && x !== null && typeof i.variantId === "string" && Number.isInteger(i.quantity) && i.quantity > 0;
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) {
      const items = parsed
        .filter(isItem)
        .slice(0, 30)
        .map((i) => ({ variantId: i.variantId, quantity: Math.min(i.quantity, MAX_QTY) }));
      snapshot = items.length ? items : EMPTY;
    }
  } catch {
    snapshot = EMPTY;
  }
}

function emit() {
  listeners.forEach((l) => l());
}

function commit(next: CartItem[]) {
  snapshot = next.length ? next : EMPTY;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(snapshot));
  } catch {}
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      loaded = false;
      load();
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  load();
  return snapshot;
}

export function useCart() {
  const items = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
  const count = items.reduce((n, i) => n + i.quantity, 0);
  return { items, count };
}

export function addToCart(variantId: string, quantity: number, max = MAX_QTY) {
  load();
  const limit = Math.min(max, MAX_QTY);
  const existing = snapshot.find((i) => i.variantId === variantId);
  if (existing) {
    commit(snapshot.map((i) => (i.variantId === variantId ? { ...i, quantity: Math.min(i.quantity + quantity, limit) } : i)));
  } else {
    commit([...snapshot, { variantId, quantity: Math.min(quantity, limit) }]);
  }
}

export function setCartQuantity(variantId: string, quantity: number) {
  load();
  commit(snapshot.map((i) => (i.variantId === variantId ? { ...i, quantity: Math.max(1, Math.min(quantity, MAX_QTY)) } : i)));
}

export function removeFromCart(variantId: string) {
  load();
  commit(snapshot.filter((i) => i.variantId !== variantId));
}

export function clearCart() {
  load();
  commit([]);
}