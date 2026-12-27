import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { getApiErrorMessage, getApiFieldIssues } from "@/store/api/getApiErrorMessage";

export function applyApiErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly string[],
  fallback: string,
): string | null {
  const issues = getApiFieldIssues(error);
  const unplaced = issues.filter((issue) => !fields.includes(issue.path));
  issues
    .filter((issue) => fields.includes(issue.path))
    .forEach((issue) =>
      setError(issue.path as Path<T>, { type: "server", message: issue.message }),
    );
  if (issues.length > 0 && unplaced.length === 0) return null;
  return unplaced[0]?.message ?? getApiErrorMessage(error, fallback);
}
