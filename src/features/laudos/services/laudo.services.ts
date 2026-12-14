import { logActivity } from "@/shared/lib/activity/log-activity";
import { getOrganizationOverrideId } from "@/shared/lib/organization/current-client";
import { getOrganizationIdFromRecord } from "@/shared/lib/organization/scope";
import { createClient } from "@/shared/lib/supabase/client";
import type { Laudo } from "@/shared/types";

export type LaudoDetalhe = Omit<Laudo, "laudador_id" | "organization_id"> & {
  pacientes: { id: string; nome_completo: string } | null;
  profiles: { full_name: string } | null;
};

export async function getLaudoById(id: string): Promise<LaudoDetalhe> {
  const supabase = createClient();
  const organizationId = await getCurrentOrganizationId();

  let query = supabase
    .from("laudos")
    .select(
      `
      id,
      paciente_id,
      data_laudo,
      resultado_rd,
      descricao,
      dilatacao,
      classificacao_od,
      classificacao_oe,
      edema_macular_od,
      edema_macular_oe,
      conduta,
      retorno_em,
      created_at,
      updated_at,
      pacientes(id, nome_completo),
      profiles!laudos_laudador_id_fkey(full_name)
      `,
    )
    .eq("id", id);

  if (organizationId) {
    query = query.eq("organization_id", organizationId);
  }

  const { data, error } = await query.single();

  if (error) throw new Error(error.message);
  return data as unknown as LaudoDetalhe;
}

export type AtualizarLaudoInput = Partial<
  Pick<
    Laudo,
    | "data_laudo"
    | "resultado_rd"
    | "descricao"
    | "dilatacao"
    | "classificacao_od"
    | "classificacao_oe"
    | "edema_macular_od"
    | "edema_macular_oe"
    | "conduta"
    | "retorno_em"
  >
>;

export async function atualizarLaudo(id: string, input: AtualizarLaudoInput) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const organizationId = user ? await getCurrentOrganizationId() : undefined;

  let query = supabase
    .from("laudos")
    .update(input)
    .eq("id", id);

  if (organizationId) {
    query = query.eq("organization_id", organizationId);
  }

  const { data, error } = await query
    .select("id, paciente_id, pacientes(nome_completo)")
    .single();

  if (error) throw new Error(error.message);

  if (user) {
    const raw = data.pacientes as unknown;
    const paciente = Array.isArray(raw)
      ? (raw[0] as { nome_completo: string } | undefined)
      : (raw as { nome_completo: string } | null);
    await logActivity({
      user_id: user.id,
      action: "laudo_editado",
      entity_type: "laudo",
      entity_id: id,
      description: `editou o laudo de ${paciente?.nome_completo ?? "um paciente"}`,
      organization_id: organizationId,
    });
  }

  return data;
}

async function getCurrentOrganizationId() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return undefined;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (data?.role === "developer") {
    return getOrganizationOverrideId() ?? getOrganizationIdFromRecord(data);
  }

  return getOrganizationIdFromRecord(data);
}
