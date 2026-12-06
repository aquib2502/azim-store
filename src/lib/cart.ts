"use client";

import { useSyncExternalStore } from "react";

export type CartLines = Record<string, number>; // product id -> quantity

const KEY = "azim-cart";
const EMPTY: CartLines = {};
const listeners = new Set<() => void>();
let cache: CartLines | null = null;

function read(): CartLines {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    cache = raw && typeof raw === "object" ? (raw as CartLines) : {};
  } catch {
    cache = {};
  }
  return cache;
}

function write(next: CartLines) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage can be unavailable (private mode); the cart still works in memory.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = () => {
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export function setQuantity(id: string, quantity: number) {
  const next = { ...read() };
  if (quantity <= 0) delete next[id];
  else next[id] = Math.min(quantity, 99);
  write(next);
}

export const addToCart = (id: string, quantity = 1) =>
  setQuantity(id, (read()[id] ?? 0) + quantity);
