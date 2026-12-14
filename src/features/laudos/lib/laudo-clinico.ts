import { addMonths, format, parseISO } from "date-fns";
import type {
  ClassificacaoRDOlho,
  CondutaLaudo,
  PacienteStatusOperacional,
  ResultadoRD,
} from "@/shared/types";

export const classificacaoRDLabel: Record<ClassificacaoRDOlho, string> = {
  sem_rd: "Sem retinopatia",
  rdnp_leve: "RDNP leve",
  rdnp_moderada: "RDNP moderada",
  rdnp_grave: "RDNP grave",
  rdp: "RD proliferativa",
  nao_gradavel: "Não gradável",
};

export const classificacaoRDBadge: Record<ClassificacaoRDOlho, string> = {
  sem_rd: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rdnp_leve: "bg-amber-50 text-amber-700 border-amber-200",
  rdnp_moderada: "bg-amber-50 text-amber-800 border-amber-300",
  rdnp_grave: "bg-orange-50 text-orange-800 border-orange-300",
  rdp: "bg-rose-50 text-rose-700 border-rose-200",
  nao_gradavel: "bg-slate-100 text-slate-600 border-slate-200",
};

export const condutaLabel: Record<CondutaLaudo, string> = {
  retorno_12_meses: "Novo exame em 12 meses",
  retorno_6_meses: "Novo exame em 6 meses",
  encaminhar_eletivo: "Encaminhar ao oftalmologista (eletivo)",
  encaminhar_urgente: "Encaminhar ao oftalmologista (urgente)",
  repetir_exame: "Repetir exame (imagem não gradável)",
};

export const condutaBadge: Record<CondutaLaudo, string> = {
  retorno_12_meses: "bg-emerald-50 text-emerald-700 border-emerald-200",
  retorno_6_meses: "bg-sky-50 text-sky-700 border-sky-200",
  encaminhar_eletivo: "bg-amber-50 text-amber-800 border-amber-300",
  encaminhar_urgente: "bg-rose-50 text-rose-700 border-rose-200",
  repetir_exame: "bg-slate-100 text-slate-600 border-slate-200",
};

/** Prazo, em meses a partir da data do laudo, para o retorno ou atendimento. */
const MESES_ATE_RETORNO: Record<CondutaLaudo, number> = {
  retorno_12_meses: 12,
  retorno_6_meses: 6,
  encaminhar_eletivo: 3,
  encaminhar_urgente: 1,
  repetir_exame: 1,
};

const GRAVIDADE: Record<ClassificacaoRDOlho, number> = {
  nao_gradavel: -1,
  sem_rd: 0,
  rdnp_leve: 1,
  rdnp_moderada: 2,
  rdnp_grave: 3,
  rdp: 4,
};

export type AvaliacaoOlhos = {
  classificacao_od: ClassificacaoRDOlho | null;
  classificacao_oe: ClassificacaoRDOlho | null;
  edema_macular_od: boolean;
  edema_macular_oe: boolean;
};

function classificacoesInformadas(avaliacao: AvaliacaoOlhos) {
  return [avaliacao.classificacao_od, avaliacao.classificacao_oe].filter(
    (value): value is ClassificacaoRDOlho => value !== null,
  );
}

function piorClassificacao(classificacoes: ClassificacaoRDOlho[]) {
  return classificacoes.reduce<ClassificacaoRDOlho | null>(
    (pior, atual) =>
      pior === null || GRAVIDADE[atual] > GRAVIDADE[pior] ? atual : pior,
    null,
  );
}

/**
 * Sugere a conduta a partir do pior olho. Baseado nas condutas do rastreio
 * de retinopatia diabética (ICO/NHS): proliferativa é urgente, grave ou edema
 * macular é encaminhamento eletivo, moderada encurta o intervalo de retorno.
 * É só uma sugestão: o laudador pode trocar no formulário.
 */
export function sugerirConduta(avaliacao: AvaliacaoOlhos): CondutaLaudo | null {
  const classificacoes = classificacoesInformadas(avaliacao);
  if (classificacoes.length === 0) return null;

  const pior = piorClassificacao(classificacoes);
  const temEdema = avaliacao.edema_macular_od || avaliacao.edema_macular_oe;

  if (pior === "rdp") return "encaminhar_urgente";
  if (pior === "rdnp_grave" || temEdema) return "encaminhar_eletivo";
  if (classificacoes.includes("nao_gradavel")) return "repetir_exame";
  if (pior === "rdnp_moderada") return "retorno_6_meses";
  return "retorno_12_meses";
}

/** Sugere o resultado resumido usado nos relatórios e gráficos. */
export function sugerirResultado(avaliacao: AvaliacaoOlhos): ResultadoRD | null {
  const classificacoes = classificacoesInformadas(avaliacao);
  if (classificacoes.length === 0) return null;

  const pior = piorClassificacao(classificacoes);

  if (pior === "rdp") return "Retinopatia diabética proliferativa";
  if (pior === "rdnp_leve" || pior === "rdnp_moderada" || pior === "rdnp_grave") {
    return "Retinopatia diabética não proliferativa";
  }
  if (classificacoes.includes("nao_gradavel")) return "Qualidade da imagem ruim";
  return "Exame de retinografia normal";
}

/** Data ISO (yyyy-MM-dd) do retorno, contada a partir da data do laudo. */
export function calcularRetorno(
  dataLaudoIso: string,
  conduta: CondutaLaudo,
): string {
  return format(
    addMonths(parseISO(dataLaudoIso), MESES_ATE_RETORNO[conduta]),
    "yyyy-MM-dd",
  );
}

export function isCondutaDeEncaminhamento(conduta: CondutaLaudo | null) {
  return conduta === "encaminhar_eletivo" || conduta === "encaminhar_urgente";
}

/** Status da esteira que o paciente assume depois de laudado. */
export function statusAposLaudo(
  conduta: CondutaLaudo | null,
): PacienteStatusOperacional {
  return isCondutaDeEncaminhamento(conduta) ? "encaminhado" : "laudado";
}
