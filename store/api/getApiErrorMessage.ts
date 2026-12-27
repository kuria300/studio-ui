import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { SerializedError } from "@reduxjs/toolkit";

const DEFAULT_ERROR_MESSAGE = "Something went wrong. Please try again.";

export interface ApiFieldIssue {
  path: string;
  message: string;
}

interface ApiErrorBody {
  error: { code: string; message: string; details?: unknown };
}

export type ApiError = FetchBaseQueryError | SerializedError | undefined | null;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

function bodyOf(error: unknown): ApiErrorBody | null {
  if (!isRecord(error) || !("data" in error)) return null;
  const data = error.data;
  if (!isRecord(data) || !isRecord(data.error)) return null;
  const { code, message, details } = data.error;
  if (typeof code !== "string" || typeof message !== "string") return null;
  return { error: { code, message, details } };
}

export const getApiErrorCode = (error: unknown): string | null => bodyOf(error)?.error.code ?? null;

export function getApiFieldIssues(error: unknown): ApiFieldIssue[] {
  const details = bodyOf(error)?.error.details;
  if (!Array.isArray(details)) return [];
  return details.filter(
    (d): d is ApiFieldIssue =>
      isRecord(d) && typeof d.path === "string" && typeof d.message === "string",
  );
}

export function getApiErrorMessage(error: unknown, fallback = DEFAULT_ERROR_MESSAGE): string {
  if (!isRecord(error)) return fallback;
  const status = error.status;

  if (status === "FETCH_ERROR") {
    return "Could not reach the server. Check your connection and try again.";
  }
  if (status === "TIMEOUT_ERROR") {
    return "The server took too long to respond. Please try again.";
  }
  if (status === 429) return "Too many attempts. Wait a few minutes and try again.";
  if (status === "PARSING_ERROR") return fallback;

  const backendMessage = bodyOf(error)?.error.message;
  if (backendMessage) return backendMessage;

  if (typeof error.message === "string" && error.message.length > 0) return error.message;
  return fallback;
}
