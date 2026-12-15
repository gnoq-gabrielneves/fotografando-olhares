import {
  AWAITING_LAUDO_STATUSES,
  PRAZO_LAUDO_DIAS_PADRAO,
} from "@/shared/lib/clinical/rules";
import { getCurrentOrganizationId } from "@/shared/lib/organization/current-client";
import { createClient } from "@/shared/lib/supabase/client";
import type { PacienteStatusOperacional } from "@/shared/types";
import { limiteCadastroAtrasado } from "../lib/prazo-laudo";

/** A fila mostra os mais antigos primeiro; acima disso o laudador usa "Próximo paciente". */
export const FILA_LIMITE = 100;

export type PacienteNaFila = {
  id: string;
  nome_completo: string;
  created_at: string;
  status_operacional: PacienteStatusOperacional;
  laudo_reservado_por: string | null;
  laudo_reservado_em: string | null;
  locais_atendimento: { nome: string } | null;
  reservado_por: { full_name: string } | null;
};

export type FilaLaudos = {
  organizationId: string | null;
  prazoDias: number;
  total: number;
  atrasados: number;
  pacientes: PacienteNaFila[];
};

async function requireOrganizationId() {
  const organizationId = await getCurrentOrganizationId();
  if (!organizationId) throw new Error("Organização não encontrada");
  return organizationId;
}

export async function getPrazoLaudoDias(organizationId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("clinical_settings")
    .select("prazo_laudo_dias")
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data?.prazo_laudo_dias as number | undefined) ?? PRAZO_LAUDO_DIAS_PADRAO;
}

function filaQuery(organizationId: string) {
  return createClient()
    .from("pacientes")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", organizationId)
    .in("status_operacional", AWAITING_LAUDO_STATUSES);
}

async function contarFila(organizationId: string) {
  const prazoDias = await getPrazoLaudoDias(organizationId);
  const limite = limiteCadastroAtrasado(prazoDias).toISOString();

  const [total, atrasados] = await Promise.all([
    filaQuery(organizationId),
    filaQuery(organizationId).lt("created_at", limite),
  ]);

  if (total.error) throw new Error(total.error.message);
  if (atrasados.error) throw new Error(atrasados.error.message);

  return {
    prazoDias,
    total: total.count ?? 0,
    atrasados: atrasados.count ?? 0,
  };
}

/** Totais da fila, contados no banco sem baixar linhas (usado na home). */
export async function getResumoFila() {
  return contarFila(await requireOrganizationId());
}

export async function getFilaLaudos(): Promise<FilaLaudos> {
  const organizationId = await requireOrganizationId();
  const supabase = createClient();

  const [resumo, lista] = await Promise.all([
    contarFila(organizationId),
    supabase
      .from("pacientes")
      .select(
        `
        id,
        nome_completo,
        created_at,
        status_operacional,
        laudo_reservado_por,
        laudo_reservado_em,
        locais_atendimento(nome),
        reservado_por:profiles!pacientes_laudo_reservado_por_fkey(full_name)
        `,
      )
      .eq("organization_id", organizationId)
      .in("status_operacional", AWAITING_LAUDO_STATUSES)
      .order("created_at", { ascending: true })
      .limit(FILA_LIMITE),
  ]);

  if (lista.error) throw new Error(lista.error.message);

  return {
    organizationId,
    prazoDias: resumo.prazoDias,
    total: resumo.total,
    atrasados: resumo.atrasados,
    pacientes: (lista.data ?? []) as unknown as PacienteNaFila[],
  };
}

/**
 * Reserva um paciente para o usuário atual laudar. Sem pacienteId, pega o
 * que espera há mais tempo. Retorna null se a fila está vazia ou se o
 * paciente já está reservado por outra pessoa.
 */
export async function reservarPacienteParaLaudo(pacienteId?: string) {
  const organizationId = await requireOrganizationId();
  const { data, error } = await createClient().rpc(
    "reservar_paciente_para_laudo",
    {
      p_organization_id: organizationId,
      p_paciente_id: pacienteId ?? null,
    },
  );

  if (error) throw new Error(error.message);
  return (data as string | null) ?? null;
}

export async function liberarReservaLaudo(pacienteId: string) {
  const { error } = await createClient().rpc("liberar_reserva_laudo", {
    p_paciente_id: pacienteId,
  });

  if (error) throw new Error(error.message);
}

/** Reservas expiram no banco depois de 2 horas sem laudo. */
const RESERVA_VALIDA_MS = 2 * 60 * 60 * 1000;

export function isReservaAtiva(reservadoEm: string | null, agora = Date.now()) {
  if (!reservadoEm) return false;
  return agora - new Date(reservadoEm).getTime() < RESERVA_VALIDA_MS;
}
