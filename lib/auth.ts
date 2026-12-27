import type { User } from "@/lib/types";

export function safeNextPath(next: unknown): string | null {
  if (typeof next !== "string" || !next.startsWith("/")) return null;
  if (next[1] === "/" || next[1] === "\\") return null;
  if (/[\u0000-\u001f\u007f]/.test(next)) return null;
  if (/^\/(login|register)(?:[/?#]|$)/.test(next)) return null;
  return next;
}

export const defaultHomeFor = (user: User | null) =>
  user?.role === "ADMIN" ? "/admin" : "/account";

export const loginHref = (next?: string | null) =>
  next ? `/login?next=${encodeURIComponent(next)}` : "/login";
