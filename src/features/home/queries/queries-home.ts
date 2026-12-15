import { createClient } from "@/shared/lib/supabase/client";
import { getCurrentOrganizationId } from "@/shared/lib/organization/current-client";
import { scopeToOrganization } from "@/shared/lib/organization/scope";
import type { PacienteResumo } from "@/shared/types";

const ULTIMOS_PACIENTES_LIMIT = 5;

export async function getUltimosPacientes(): Promise<PacienteResumo[]> {
  const supabase = createClient();
  const organizationId = await getCurrentOrganizationId();

  const query = supabase
    .from("pacientes")
    .select(
      `
      id,
      nome_completo,
      created_at,
      locais_atendimento(nome),
      profiles!pacientes_extensionista_id_fkey(full_name),
      laudos(resultado_rd)
    `,
    )
    .order("created_at", { ascending: false });

  const { data, error } = await scopeToOrganization(query, organizationId).limit(
    ULTIMOS_PACIENTES_LIMIT,
  );

  if (error) throw new Error(error.message);
  return data as unknown as PacienteResumo[];
}
