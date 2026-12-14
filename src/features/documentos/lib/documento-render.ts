import type { DocumentoClinicoTabela } from "@/shared/types";
import {
  escapeHtml,
  formatPrintLongDate as formatDate,
  formatPrintShortDate as formatShortDate,
  formatSexo,
  printDocumentStyles,
  printHtml,
} from "@/shared/lib/print/print-document";
import { markdownToHtml } from "./documento-markdown";
import { documentoTipoLabel } from "./documentos-labels";

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

export function getDocumentoFileName(documento: DocumentoClinicoTabela) {
  const title = slugify(documento.title) || "documento-clinico";
  return `${title}.html`;
}

export function buildDocumentoHtml(documento: DocumentoClinicoTabela) {
  const tipo = documentoTipoLabel[documento.document_type];
  const paciente = documento.pacientes?.nome_completo ?? "Sem paciente vinculado";
  const dataEmissao = formatDate(documento.issued_at ?? documento.created_at);
  const localData = [documento.clinic_city, dataEmissao].filter(Boolean).join(", ");
  const physicianName = documento.physician_name ?? "Médica responsável";
  const physicianCrm = documento.physician_crm ?? "CRM não informado";
  const content = markdownToHtml(documento.content);

  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(documento.title)}</title>
    <style>
      ${printDocumentStyles}
    </style>
  </head>
  <body>
    <main class="page">
      <header class="doc-header">
        <div class="brand">
          ${
            documento.clinic_logo_url
              ? `<img class="logo" src="${escapeHtml(documento.clinic_logo_url)}" alt="" />`
              : ""
          }
          <div>
            <p class="clinic-name">${escapeHtml(documento.clinic_name ?? "Clínica/Hospital")}</p>
            <p class="eyebrow">${escapeHtml(tipo)}</p>
          </div>
        </div>
        <p class="issued-place">${escapeHtml(localData || dataEmissao)}</p>
      </header>
      <h1>${escapeHtml(documento.title)}</h1>
      <section class="meta" aria-label="Dados do paciente">
        <div>
          <span class="label">Paciente</span>
          <span class="value">${escapeHtml(paciente)}</span>
        </div>
        <div>
          <span class="label">Nascimento</span>
          <span class="value">${escapeHtml(formatShortDate(documento.pacientes?.data_nascimento ?? null))}</span>
        </div>
        <div>
          <span class="label">Sexo</span>
          <span class="value">${escapeHtml(formatSexo(documento.pacientes?.sexo))}</span>
        </div>
        <div>
          <span class="label">Nome da mãe</span>
          <span class="value">${escapeHtml(documento.pacientes?.nome_mae ?? "-")}</span>
        </div>
        <div>
          <span class="label">Telefone</span>
          <span class="value">${escapeHtml(documento.pacientes?.telefone ?? "-")}</span>
        </div>
        <div>
          <span class="label">Endereço</span>
          <span class="value">${escapeHtml(documento.pacientes?.endereco ?? "-")}</span>
        </div>
      </section>
      ${
        documento.clinical_justification || documento.material_to_examine
          ? `<section class="meta" aria-label="Informações clínicas">
        <div>
          <span class="label">Justificativa clínica</span>
          <span class="value">${escapeHtml(documento.clinical_justification ?? "-")}</span>
        </div>
        <div>
          <span class="label">Material a examinar</span>
          <span class="value">${escapeHtml(documento.material_to_examine ?? "-")}</span>
        </div>
      </section>`
          : ""
      }
      <section class="content">
        <p class="content-title">Conteúdo</p>
        ${content}
      </section>
      <footer class="signature">
        <strong>${escapeHtml(physicianName)}</strong><br />
        ${escapeHtml(physicianCrm)}
      </footer>
      <p class="disclaimer">
        Documento emitido pelo sistema Fotografando Olhares. Antes de uso externo,
        valide identificação profissional, assinatura e requisitos regulatórios aplicáveis.
      </p>
    </main>
  </body>
</html>`;
}

export function downloadDocumento(documento: DocumentoClinicoTabela) {
  const blob = new Blob([buildDocumentoHtml(documento)], {
    type: "text/html;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = getDocumentoFileName(documento);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function printDocumento(documento: DocumentoClinicoTabela) {
  printHtml(buildDocumentoHtml(documento));
}
