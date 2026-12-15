/**
 * O PostgREST devolve relações embutidas como objeto ou como lista, conforme a
 * cardinalidade que ele infere. Normaliza para um único registro.
 */
export function getEmbeddedOne<T>(relation: T | T[] | null | undefined): T | null {
  if (Array.isArray(relation)) return relation[0] ?? null;
  return relation ?? null;
}
