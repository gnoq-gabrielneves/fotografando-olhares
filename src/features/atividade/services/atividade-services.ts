import { createClient } from "@/shared/lib/supabase/client";
import { getCurrentOrganizationId } from "@/shared/lib/organization/current-client";
import { scopeToOrganization } from "@/shared/lib/organization/scope";
import { ACTIVITY_FILTER_ALL } from "@/features/atividade/lib/activity-actions";

export type AtividadeLog = {
  id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  description: string;
  created_at: string;
  profiles: { full_name: string; avatar_url: string | null } | null;
};

export type FiltrosAtividade = {
  action?: string;
  user_id?: string;
  page?: number;
  pageSize?: number;
};

const ATIVIDADE_COLUMNS =
  "id, action, entity_type, entity_id, description, created_at, profiles(full_name, avatar_url)";

const DEFAULT_PAGE_SIZE = 25;

function isFiltroAtivo(value?: string): value is string {
  return Boolean(value) && value !== ACTIVITY_FILTER_ALL;
}

export async function getAtividadeRecente(limit = 20): Promise<AtividadeLog[]> {
  const supabase = createClient();
  const organizationId = await getCurrentOrganizationId();

  const query = supabase
    .from("activity_logs")
    .select(ATIVIDADE_COLUMNS)
    .order("created_at", { ascending: false });

  const { data, error } = await scopeToOrganization(query, organizationId).limit(
    limit,
  );

  if (error) throw new Error(error.message);
  return data as unknown as AtividadeLog[];
}

export async function getAtividadePaginada(
  filtros: FiltrosAtividade = {},
): Promise<{ data: AtividadeLog[]; count: number }> {
  const supabase = createClient();
  const organizationId = await getCurrentOrganizationId();
  const { action, user_id, page = 1, pageSize = DEFAULT_PAGE_SIZE } = filtros;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = scopeToOrganization(
    supabase
      .from("activity_logs")
      .select(ATIVIDADE_COLUMNS, { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to),
    organizationId,
  );

  if (isFiltroAtivo(action)) query = query.eq("action", action);
  if (isFiltroAtivo(user_id)) query = query.eq("user_id", user_id);

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    data: data as unknown as AtividadeLog[],
    count: count ?? 0,
  };
}

export async function getUsuariosAtivos(): Promise<
  { id: string; full_name: string }[]
> {
  const supabase = createClient();
  const organizationId = await getCurrentOrganizationId();

  const { data, error } = await scopeToOrganization(
    supabase.from("profiles").select("id, full_name").order("full_name"),
    organizationId,
  );

  if (error) throw new Error(error.message);
  return data ?? [];
}
