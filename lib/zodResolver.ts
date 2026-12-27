import type { FieldError, FieldErrors, FieldValues, Resolver } from "react-hook-form";
import type { z } from "zod";

type ErrorTree = { [key: string]: ErrorTree | FieldError };

function setPath(tree: ErrorTree, path: PropertyKey[], error: FieldError) {
  const keys = path.map(String);
  let node = tree;
  keys.forEach((key, index) => {
    if (index === keys.length - 1) {
      if (!(key in node)) node[key] = error;
      return;
    }
    const next = node[key];
    if (!next || "message" in next) node[key] = {};
    node = node[key] as ErrorTree;
  });
}

export const zodResolver =
  <Input extends FieldValues, Output extends FieldValues>(
    schema: z.ZodType<Output, Input>,
  ): Resolver<Input, unknown, Output> =>
  async (values) => {
    const result = await schema.safeParseAsync(values);
    if (result.success) return { values: result.data, errors: {} };

    const errors: ErrorTree = {};
    for (const issue of result.error.issues) {
      if (issue.path.length === 0) continue;
      setPath(errors, issue.path, { type: issue.code, message: issue.message });
    }
    return { values: {}, errors: errors as FieldErrors<Input> };
  };
