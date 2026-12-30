'use client';

// The basket lives in the admin's browser until a link is created, so ticks survive a refresh.

import { useSyncExternalStore } from 'react';
import type { Item } from './types';

export type BasketState = { basket: Item[]; draft: { clientFirstName: string; title: string; note: string } };

const KEY = 'fp-basket-v1';
const empty = (): BasketState => ({ basket: [], draft: { clientFirstName: '', title: '', note: '' } });
let state: BasketState | null = null;
const listeners = new Set<() => void>();

function getSnapshot(): BasketState {
  if (!state) {
    try {
      state = { ...empty(), ...JSON.parse(window.localStorage.getItem(KEY) ?? '{}') };
    } catch {
      state = empty();
    }
  }
  return state!;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    state = null;
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function update(change: (s: BasketState) => BasketState) {
  state = change(getSnapshot());
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Keep working in memory if storage is full or blocked.
  }
  listeners.forEach((l) => l());
}

/** null while rendering on the server and during hydration. */
export function useBasket(): BasketState | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
