import { countBy, withPercentual } from "@/shared/lib/aggregate";
import { RD_POSITIVE_RESULTS } from "@/shared/lib/clinical/rules";
import { formatDisplayTextOrDash } from "@/shared/lib/format/text";
import { getCurrentOrganizationId } from "@/shared/lib/organization/current-client";
import { scopeToOrganization } from "@/shared/lib/organization/scope";
import { createClient } from "@/shared/lib/supabase/client";
import { fetchAllRows } from "@/shared/lib/supabase/fetch-all";
import { getEmbeddedOne } from "@/shared/lib/supabase/relations";

/**
 * Indicadores usados tanto na home quanto em relatórios. Totais são contados
 * no banco; distribuições paginam as linhas para não parar em 1000 registros.
 */

const NAO_INFORMADO = "Não informado";

export type ResumoGeral = {
  totalPacientes: number;
  totalLaudos: number;
  /** Pacientes que ainda não têm nenhum laudo. */
  totalPendentes: number;
  totalComRD: number;
};

export async function getResumoGeral(): Promise<ResumoGeral> {
  const supabase = createClient();
  const organizationId = await getCurrentOrganizationId();
  const count = { count: "exact", head: true } as const;

  const [pacientes, laudos, pacientesComLaudo, laudosComRD] = await Promise.all([
    scopeToOrganization(supabase.from("pacientes").select("id", count), organizationId),
    scopeToOrganization(supabase.from("laudos").select("id", count), organizationId),
    scopeToOrganization(
      supabase.from("pacientes").select("id, laudos!inner(id)", count),
      organizationId,
    ),
    scopeToOrganization(
      supabase.from("laudos").select("id", count).in("resultado_rd", RD_POSITIVE_RESULTS),
      organizationId,
    ),
  ]);

  for (const { error } of [pacientes, laudos, pacientesComLaudo, laudosComRD]) {
    if (error) throw new Error(error.message);
  }

  const totalPacientes = pacientes.count ?? 0;

  return {
    totalPacientes,
    totalLaudos: laudos.count ?? 0,
    totalPendentes: Math.max(0, totalPacientes - (pacientesComLaudo.count ?? 0)),
    totalComRD: laudosComRD.count ?? 0,
  };
}

export async function getDistribuicaoResultados() {
  const supabase = createClient();
  const organizationId = await getCurrentOrganizationId();

  const laudos = await fetchAllRows((from, to) =>
    scopeToOrganization(
      supabase.from("laudos").select("resultado_rd").order("id").range(from, to),
      organizationId,
    ),
  );

  return withPercentual(countBy(laudos, (laudo) => laudo.resultado_rd));
}

type PacienteLocalRow = {
  locais_atendimento: { nome: string | null } | { nome: string | null }[] | null;
};

export async function getDistribuicaoPorLocal() {
  const supabase = createClient();
  const organizationId = await getCurrentOrganizationId();

  const rows = await fetchAllRows((from, to) =>
    scopeToOrganization(
      supabase
        .from("pacientes")
        .select("locais_atendimento(nome)")
        .order("id")
        .range(from, to),
      organizationId,
    ),
  );
  const pacientes = rows as unknown as PacienteLocalRow[];

  return countBy(pacientes, (paciente) => {
    const nome = getEmbeddedOne(paciente.locais_atendimento)?.nome;
    return nome ? formatDisplayTextOrDash(nome) : NAO_INFORMADO;
  });
}
