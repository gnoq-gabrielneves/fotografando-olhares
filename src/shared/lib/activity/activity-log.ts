import type { SupabaseClient } from "@supabase/supabase-js";
import {
  getOrganizationIdFromRecord,
  withOrganizationId,
} from "@/shared/lib/organization/scope";

export const ACTIVITY_ACTIONS = [
  "paciente_criado",
  "paciente_editado",
  "paciente_excluido",
  "laudo_criado",
  "laudo_editado",
  "documento_criado",
  "documento_excluido",
  "usuario_criado",
  "pacientes_exportados",
  "laudos_exportados",
] as const;

export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number];

export type LogActivityInput = {
  user_id: string;
  action: ActivityAction;
  entity_type: string;
  entity_id?: string;
  description: string;
  organization_id?: string | null;
};

/**
 * Grava um registro em `activity_logs`. Recebe o cliente Supabase para servir
 * tanto ao navegador quanto ao servidor.
 */
export async function insertActivityLog(
  supabase: SupabaseClient,
  { organization_id, ...log }: LogActivityInput,
) {
  const organizationId =
    organization_id ?? (await getUserOrganizationId(supabase, log.user_id));

  await supabase
    .from("activity_logs")
    .insert(withOrganizationId(log, organizationId));
}

async function getUserOrganizationId(supabase: SupabaseClient, userId: string) {
  const { data } = await supabase
    .from("profiles")
    .select("organization_id")
    .eq("id", userId)
    .maybeSingle();

  return getOrganizationIdFromRecord(data);
}
