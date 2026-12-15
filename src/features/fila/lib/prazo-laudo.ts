import { addDays, differenceInCalendarDays } from "date-fns";

/** Dias antes do vencimento em que o paciente passa a aparecer como "vence em breve". */
export const DIAS_ALERTA_VENCIMENTO = 2;

export type SituacaoPrazo = "atrasado" | "vence_em_breve" | "no_prazo";

export type PrazoLaudo = {
  venceEm: Date;
  diasEsperando: number;
  /** Negativo quando o prazo já passou. */
  diasRestantes: number;
  situacao: SituacaoPrazo;
};

export function calcularPrazoLaudo(
  cadastradoEm: string,
  prazoDias: number,
  hoje: Date = new Date(),
): PrazoLaudo {
  const cadastro = new Date(cadastradoEm);
  const venceEm = addDays(cadastro, prazoDias);
  const diasRestantes = differenceInCalendarDays(venceEm, hoje);

  return {
    venceEm,
    diasEsperando: differenceInCalendarDays(hoje, cadastro),
    diasRestantes,
    situacao:
      diasRestantes < 0
        ? "atrasado"
        : diasRestantes <= DIAS_ALERTA_VENCIMENTO
          ? "vence_em_breve"
          : "no_prazo",
  };
}

/** Pacientes cadastrados antes deste instante já estão com o laudo atrasado. */
export function limiteCadastroAtrasado(prazoDias: number, agora: Date = new Date()) {
  return addDays(agora, -prazoDias);
}

export function descreverPrazo({ diasRestantes, situacao }: PrazoLaudo) {
  if (situacao === "atrasado") {
    const atraso = Math.abs(diasRestantes);
    return `Atrasado ${atraso} dia${atraso === 1 ? "" : "s"}`;
  }
  if (diasRestantes === 0) return "Vence hoje";
  return `Vence em ${diasRestantes} dia${diasRestantes === 1 ? "" : "s"}`;
}

export const situacaoPrazoBadge: Record<SituacaoPrazo, string> = {
  atrasado: "bg-rose-50 text-rose-700 border-rose-200",
  vence_em_breve: "bg-amber-50 text-amber-800 border-amber-300",
  no_prazo: "bg-emerald-50 text-emerald-700 border-emerald-200",
};
