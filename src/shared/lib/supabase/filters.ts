/**
 * Escapa o texto digitado pelo usuário para uso em `ilike`: `%`, `_` e `\`
 * deixam de ser curingas e passam a valer como caracteres literais.
 */
export function escapeLikePattern(value: string) {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

/**
 * Monta um valor `ilike` "contém" seguro para usar dentro de `.or()`.
 * O valor vai entre aspas duplas, então vírgulas, pontos e parênteses do texto
 * não viram novos filtros do PostgREST.
 */
export function orIlikeContains(column: string, value: string) {
  const pattern = `%${escapeLikePattern(value)}%`;
  const quoted = pattern.replace(/["\\]/g, (char) => `\\${char}`);
  return `${column}.ilike."${quoted}"`;
}
