import type { PostgrestError } from "@supabase/supabase-js";

/** O PostgREST do Supabase devolve no máximo 1000 linhas por requisição. */
export const SUPABASE_MAX_ROWS = 1000;

type PageResult<Row> = PromiseLike<{
  data: Row[] | null;
  error: PostgrestError | null;
}>;

/**
 * Busca todas as linhas de uma consulta, página por página.
 *
 * `buildPage` recebe o intervalo (inclusive) e deve montar a consulta do zero
 * com uma ordenação estável, para que as páginas não repitam nem pulem linhas.
 * Para totais simples prefira `{ count: "exact", head: true }`.
 */
export async function fetchAllRows<Row>(
  buildPage: (from: number, to: number) => PageResult<Row>,
): Promise<Row[]> {
  const rows: Row[] = [];

  for (let from = 0; ; from += SUPABASE_MAX_ROWS) {
    const { data, error } = await buildPage(from, from + SUPABASE_MAX_ROWS - 1);
    if (error) throw new Error(error.message);

    const page = data ?? [];
    rows.push(...page);
    if (page.length < SUPABASE_MAX_ROWS) return rows;
  }
}
