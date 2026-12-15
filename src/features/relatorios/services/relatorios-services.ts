import { countBy, countByMonth, percentOf } from "@/shared/lib/aggregate";
import { isActivePendingPatientStatus } from "@/shared/lib/clinical/rules";
import { formatDisplayTextOrDash } from "@/shared/lib/format/text";
import { getCurrentOrganizationId } from "@/shared/lib/organization/current-client";
import { scopeToOrganization } from "@/shared/lib/organization/scope";
import { createClient } from "@/shared/lib/supabase/client";
import { fetchAllRows } from "@/shared/lib/supabase/fetch-all";
import { getEmbeddedOne } from "@/shared/lib/supabase/relations";
import {
  PACIENTE_STATUS_OPERACIONAIS,
  type PacienteStatusOperacional,
} from "@/shared/types";

const MS_POR_DIA = 1000 * 60 * 60 * 24;

type PacienteExtensionistaRow = {
  profiles: { full_name: string | null } | { full_name: string | null }[] | null;
};

export async function getDistribuicaoPorExtensionista() {
  const supabase = createClient();
  const organizationId = await getCurrentOrganizationId();

  const rows = await fetchAllRows((from, to) =>
    scopeToOrganization(
      supabase
        .from("pacientes")
        .select("profiles!pacientes_extensionista_id_fkey(full_name)")
        .order("id")
        .range(from, to),
      organizationId,
    ),
  );
  const pacientes = rows as unknown as PacienteExtensionistaRow[];

  return countBy(pacientes, (paciente) => {
    const nome = getEmbeddedOne(paciente.profiles)?.full_name;
    return nome ? formatDisplayTextOrDash(nome) : "Não informado";
  });
}

export async function getLaudosPorMes() {
  const supabase = createClient();
  const organizationId = await getCurrentOrganizationId();

  const laudos = await fetchAllRows((from, to) =>
    scopeToOrganization(
      supabase
        .from("laudos")
        .select("data_laudo")
        .not("data_laudo", "is", null)
        .order("id")
        .range(from, to),
      organizationId,
    ),
  );

  return countByMonth(laudos.map((laudo) => laudo.data_laudo));
}

export async function getCadastrosPorMes() {
  const supabase = createClient();
  const organizationId = await getCurrentOrganizationId();

  const pacientes = await fetchAllRows((from, to) =>
    scopeToOrganization(
      supabase.from("pacientes").select("created_at").order("id").range(from, to),
      organizationId,
    ),
  );

  return countByMonth(pacientes.map((paciente) => paciente.created_at));
}

type PacienteEsteiraRow = {
  status_operacional: PacienteStatusOperacional | null;
  created_at: string;
  laudos: { created_at: string }[] | null;
};

function diffDias(inicio: string, fim: string) {
  const inicioMs = new Date(inicio).getTime();
  const fimMs = new Date(fim).getTime();
  if (!Number.isFinite(inicioMs) || !Number.isFinite(fimMs) || fimMs < inicioMs) {
    return null;
  }
  return Math.round((fimMs - inicioMs) / MS_POR_DIA);
}

function getDiasAtePrimeiroLaudo(paciente: PacienteEsteiraRow) {
  const primeiroLaudo = (paciente.laudos ?? [])
    .map((laudo) => laudo.created_at)
    .sort()[0];

  return primeiroLaudo ? diffDias(paciente.created_at, primeiroLaudo) : null;
}

function media(valores: number[]) {
  if (valores.length === 0) return null;
  return Math.round(valores.reduce((sum, valor) => sum + valor, 0) / valores.length);
}

export async function getEsteiraClinica() {
  const supabase = createClient();
  const organizationId = await getCurrentOrganizationId();

  const rows = await fetchAllRows((from, to) =>
    scopeToOrganization(
      supabase
        .from("pacientes")
        .select("status_operacional, created_at, laudos(created_at)")
        .order("id")
        .range(from, to),
      organizationId,
    ),
  );
  const pacientes = rows as unknown as PacienteEsteiraRow[];
  const statusDe = (paciente: PacienteEsteiraRow) =>
    paciente.status_operacional ?? "cadastrado";

  const contagem = new Map(
    countBy(pacientes, statusDe).map(({ name, value }) => [name, value]),
  );
  const diasAteLaudo = pacientes
    .map(getDiasAtePrimeiroLaudo)
    .filter((dias): dias is number => dias !== null);

  const total = pacientes.length;

  return {
    total,
    totalPendencias: pacientes.filter((paciente) =>
      isActivePendingPatientStatus(statusDe(paciente)),
    ).length,
    tempoMedioAteLaudo: media(diasAteLaudo),
    distribuicao: PACIENTE_STATUS_OPERACIONAIS.map((status) => {
      const totalStatus = contagem.get(status) ?? 0;
      return { status, total: totalStatus, percentual: percentOf(totalStatus, total) };
    }),
  };
}
