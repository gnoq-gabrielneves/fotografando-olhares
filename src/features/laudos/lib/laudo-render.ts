import {
  escapeHtml,
  formatPrintLongDate,
  formatPrintShortDate,
  formatSexo,
  printDocumentStyles,
  printHtml,
} from "@/shared/lib/print/print-document";
import type {
  ClassificacaoRDOlho,
  ClinicalSettings,
  LaudoComLaudador,
  Paciente,
} from "@/shared/types";
import { classificacaoRDLabel, condutaLabel } from "./laudo-clinico";

export type LaudoPrintPaciente = Pick<
  Paciente,
  "nome_completo" | "data_nascimento" | "sexo" | "cpf_cns" | "prontuario" | "nome_mae"
> & {
  locais_atendimento: { nome: string } | null;
};

export type LaudoPrintInput = {
  laudo: LaudoComLaudador;
  paciente: LaudoPrintPaciente;
  settings: ClinicalSettings | null;
};

const laudoStyles = `
  .eyes {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin: 0 0 24px;
  }
  .eye {
    padding: 16px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
  }
  .eye-title {
    margin: 0 0 10px;
    color: #0891b2;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }
  .eye .value { margin-bottom: 8px; }
  .conduta {
    margin: 0 0 24px;
    padding: 16px;
    border-left: 4px solid #0891b2;
    border-radius: 6px;
    background: #ecfeff;
  }
  .section-title {
    margin: 0 0 10px;
    color: #64748b;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }
  .descricao {
    margin: 0 0 24px;
    color: #1f2937;
    font-size: 14px;
    white-space: pre-wrap;
  }
`;

function formatClassificacao(value: ClassificacaoRDOlho | null) {
  return value ? classificacaoRDLabel[value] : "Não avaliado";
}

function formatEdema(value: boolean | null, classificacao: ClassificacaoRDOlho | null) {
  if (classificacao === "nao_gradavel") return "Não avaliável";
  if (value === null) return "Não avaliado";
  return value ? "Presente" : "Ausente";
}

function buildEyeHtml(
  titulo: string,
  classificacao: ClassificacaoRDOlho | null,
  edema: boolean | null,
) {
  return `<div class="eye">
    <p class="eye-title">${escapeHtml(titulo)}</p>
    <span class="label">Retinopatia diabética</span>
    <span class="value">${escapeHtml(formatClassificacao(classificacao))}</span>
    <span class="label">Edema macular</span>
    <span class="value">${escapeHtml(formatEdema(edema, classificacao))}</span>
  </div>`;
}

function hasPerEyeAssessment(laudo: LaudoComLaudador) {
  return Boolean(laudo.classificacao_od || laudo.classificacao_oe);
}

export function buildLaudoHtml({ laudo, paciente, settings }: LaudoPrintInput) {
  const dataLaudo = formatPrintLongDate(laudo.data_laudo ?? laudo.created_at);
  const localData = [settings?.clinic_city, dataLaudo].filter(Boolean).join(", ");
  const laudador = laudo.profiles?.full_name ?? "Laudador";
  const titulo = `Laudo de retinografia - ${paciente.nome_completo}`;

  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(titulo)}</title>
    <style>
      ${printDocumentStyles}
      ${laudoStyles}
    </style>
  </head>
  <body>
    <main class="page">
      <header class="doc-header">
        <div class="brand">
          ${
            settings?.clinic_logo_url
              ? `<img class="logo" src="${escapeHtml(settings.clinic_logo_url)}" alt="" />`
              : ""
          }
          <div>
            <p class="clinic-name">${escapeHtml(settings?.clinic_name ?? "Clínica/Hospital")}</p>
            <p class="eyebrow">Laudo oftalmológico</p>
          </div>
        </div>
        <p class="issued-place">${escapeHtml(localData)}</p>
      </header>
      <h1>Laudo de retinografia</h1>
      <section class="meta" aria-label="Dados do paciente">
        <div>
          <span class="label">Paciente</span>
          <span class="value">${escapeHtml(paciente.nome_completo)}</span>
        </div>
        <div>
          <span class="label">Nascimento</span>
          <span class="value">${escapeHtml(formatPrintShortDate(paciente.data_nascimento))}</span>
        </div>
        <div>
          <span class="label">Sexo</span>
          <span class="value">${escapeHtml(formatSexo(paciente.sexo))}</span>
        </div>
        <div>
          <span class="label">CPF/CNS</span>
          <span class="value">${escapeHtml(paciente.cpf_cns ?? "-")}</span>
        </div>
        <div>
          <span class="label">Prontuário</span>
          <span class="value">${escapeHtml(paciente.prontuario ?? "-")}</span>
        </div>
        <div>
          <span class="label">Local de atendimento</span>
          <span class="value">${escapeHtml(paciente.locais_atendimento?.nome ?? "-")}</span>
        </div>
        <div>
          <span class="label">Data do exame</span>
          <span class="value">${escapeHtml(formatPrintShortDate(laudo.data_laudo))}</span>
        </div>
        <div>
          <span class="label">Dilatação</span>
          <span class="value">${escapeHtml(laudo.dilatacao ?? "-")}</span>
        </div>
      </section>
      ${
        hasPerEyeAssessment(laudo)
          ? `<section class="eyes" aria-label="Avaliação por olho">
        ${buildEyeHtml("Olho direito (OD)", laudo.classificacao_od, laudo.edema_macular_od)}
        ${buildEyeHtml("Olho esquerdo (OE)", laudo.classificacao_oe, laudo.edema_macular_oe)}
      </section>`
          : ""
      }
      <p class="section-title">Impressão diagnóstica</p>
      <p class="descricao"><strong>${escapeHtml(laudo.resultado_rd ?? "Sem resultado")}</strong></p>
      ${
        laudo.descricao
          ? `<p class="section-title">Descrição</p>
      <p class="descricao">${escapeHtml(laudo.descricao)}</p>`
          : ""
      }
      ${
        laudo.conduta
          ? `<section class="conduta" aria-label="Conduta">
        <span class="label">Conduta</span>
        <span class="value">${escapeHtml(condutaLabel[laudo.conduta])}</span>
        ${
          laudo.retorno_em
            ? `<span class="label" style="margin-top: 10px">Retorno ou atendimento até</span>
        <span class="value">${escapeHtml(formatPrintShortDate(laudo.retorno_em))}</span>`
            : ""
        }
      </section>`
          : ""
      }
      <footer class="signature">
        <strong>${escapeHtml(laudador)}</strong><br />
        Laudador
        ${
          settings?.physician_name
            ? `<br /><br />Responsável técnico: ${escapeHtml(settings.physician_name)}${
                settings.physician_crm ? ` - ${escapeHtml(settings.physician_crm)}` : ""
              }`
            : ""
        }
      </footer>
      <p class="disclaimer">
        Laudo emitido pelo sistema Fotografando Olhares a partir de exame de
        retinografia. Exame de rastreamento: não substitui consulta oftalmológica completa.
      </p>
    </main>
  </body>
</html>`;
}

export function printLaudo(input: LaudoPrintInput) {
  return printHtml(buildLaudoHtml(input));
}
