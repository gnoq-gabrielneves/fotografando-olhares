import type { PostgrestError } from "@supabase/supabase-js";

/** Códigos de erro do Postgres que o app trata de forma específica. */
export const POSTGRES_ERROR = {
  uniqueViolation: "23505",
  undefinedTable: "42P01",
} as const;

export function isUniqueViolation(error: Pick<PostgrestError, "code">) {
  return error.code === POSTGRES_ERROR.uniqueViolation;
}

export function isMissingTable(error: Pick<PostgrestError, "code" | "message">) {
  return (
    error.code === POSTGRES_ERROR.undefinedTable ||
    error.message.includes("does not exist")
  );
}

/**
 * Lança o erro do Supabase como `Error`, trocando a mensagem de violação de
 * unicidade por uma mensagem amigável quando informada.
 */
export function throwSupabaseError(
  error: PostgrestError,
  messages: { uniqueViolation?: string } = {},
): never {
  if (messages.uniqueViolation && isUniqueViolation(error)) {
    throw new Error(messages.uniqueViolation);
  }
  throw new Error(error.message);
}
