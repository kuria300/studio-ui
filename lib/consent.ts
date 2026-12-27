"use client";
import { useSyncExternalStore } from "react";
import { isRecord } from "@/lib/localStore";

export const CONSENT_COOKIE = "studio_consent";
export const CONSENT_VERSION = 1;
const MAX_AGE_SECONDS = 180 * 24 * 60 * 60;

export type OptionalCategory = "analytics" | "marketing";

export interface Consent {
  v: number;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  at: string;
}

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

let cachedRaw: string | null | undefined;
let cachedConsent: Consent | null = null;

function readCookie(): string | null {
  const prefix = `${CONSENT_COOKIE}=`;
  const entry = document.cookie.split("; ").find((part) => part.startsWith(prefix));
  return entry ? entry.slice(prefix.length) : null;
}

function parse(raw: string | null): Consent | null {
  if (raw === null) return null;
  try {
    const value: unknown = JSON.parse(decodeURIComponent(raw));
    if (!isRecord(value) || value.v !== CONSENT_VERSION) return null;
    if (typeof value.analytics !== "boolean" || typeof value.marketing !== "boolean") return null;
    if (typeof value.at !== "string") return null;
    return { v: CONSENT_VERSION, necessary: true, analytics: value.analytics, marketing: value.marketing, at: value.at };
  } catch (error) {
    console.warn("Ignoring an unreadable consent cookie", error);
    return null;
  }
}

export function getConsent(): Consent | null {
  const raw = readCookie();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedConsent = parse(raw);
  }
  return cachedConsent;
}

export function saveConsent(choice: Pick<Consent, OptionalCategory>) {
  const consent: Consent = {
    v: CONSENT_VERSION,
    necessary: true,
    analytics: choice.analytics,
    marketing: choice.marketing,
    at: new Date().toISOString(),
  };
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(consent))}; Path=/; Max-Age=${MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
  settingsOpen = false;
  notify();
}

export function hasConsent(category: OptionalCategory): boolean {
  return getConsent()?.[category] ?? false;
}

let settingsOpen = false;

export function openCookieSettings() {
  settingsOpen = true;
  notify();
}

export function closeCookieSettings() {
  settingsOpen = false;
  notify();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useConsent(): Consent | null | undefined {
  return useSyncExternalStore(subscribe, getConsent, () => undefined);
}

export function useCookieSettingsOpen(): boolean {
  return useSyncExternalStore(subscribe, () => settingsOpen, () => false);
}
