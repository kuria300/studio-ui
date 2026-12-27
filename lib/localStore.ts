"use client";
import { useSyncExternalStore } from "react";

export interface LocalStore<T> {
  get: () => T;
  set: (next: T) => void;
  clear: () => void;
  useValue: () => T;
}

export function createLocalStore<T>(
  key: string,
  parse: (raw: unknown) => T,
  empty: T,
): LocalStore<T> {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null = null;
  let cachedValue: T = empty;

  const get = (): T => {
    if (typeof window === "undefined") return empty;
    let raw: string | null;
    try {
      raw = window.localStorage.getItem(key);
    } catch (error) {
      console.warn(`Could not read ${key} from localStorage`, error);
      return empty;
    }
    if (raw === cachedRaw) return cachedValue;
    cachedRaw = raw;
    try {
      cachedValue = raw === null ? empty : parse(JSON.parse(raw));
    } catch (error) {
      console.warn(`Ignoring unreadable ${key} in localStorage`, error);
      cachedValue = empty;
    }
    return cachedValue;
  };

  const notify = () => listeners.forEach((listener) => listener());

  const write = (raw: string | null) => {
    try {
      if (raw === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, raw);
    } catch (error) {
      console.warn(`Could not write ${key} to localStorage`, error);
    }
    notify();
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };

  return {
    get,
    set: (next) => write(JSON.stringify(next)),
    clear: () => write(null),
    useValue: () => useSyncExternalStore(subscribe, get, () => empty),
  };
}

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
