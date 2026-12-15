export type OrganizationScopedRecord = {
  organization_id?: string | null;
};

export function getOrganizationIdFromRecord(
  record: OrganizationScopedRecord | null | undefined,
) {
  return record?.organization_id || undefined;
}

export function withOrganizationId<T extends Record<string, unknown>>(
  payload: T,
  organizationId?: string | null,
) {
  if (!organizationId) return payload;
  return {
    ...payload,
    organization_id: organizationId,
  };
}

/**
 * Restringe a consulta à organização informada. Sem organização (ex.: o
 * desenvolvedor sem organização selecionada), a consulta fica como está e o
 * RLS decide o que pode ser lido.
 */
export function scopeToOrganization<Query extends { eq: unknown }>(
  query: Query,
  organizationId?: string | null,
): Query {
  if (!organizationId) return query;

  // Os tipos genéricos do PostgREST são profundos demais para o TS inferir
  // `eq` aqui; o retorno continua sendo o mesmo builder.
  const filterable = query as unknown as {
    eq(column: string, value: string): Query;
  };
  return filterable.eq("organization_id", organizationId);
}
