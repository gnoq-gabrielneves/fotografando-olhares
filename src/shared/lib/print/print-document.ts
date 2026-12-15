/**
 * Helpers for printable clinical documents (documentos and laudos).
 * They render standalone HTML that the browser prints or saves as PDF.
 */

export function escapeHtml(value: string | null | undefined) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Date-only values (`yyyy-MM-dd`, e.g. data_nascimento) are calendar dates.
 * Parsing them with `new Date()` treats them as UTC midnight, which shows the
 * previous day in Brazil, so they are read as local dates instead.
 */
function toDate(value: string) {
  if (DATE_ONLY.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    return { date: new Date(year, month - 1, day), timeZone: undefined };
  }
  return { date: new Date(value), timeZone: "America/Sao_Paulo" };
}

function formatPrintDate(
  value: string | null,
  month: "long" | "2-digit",
) {
  if (!value) return "-";
  const { date, timeZone } = toDate(value);
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month,
    year: "numeric",
    timeZone,
  });
}

export function formatPrintLongDate(value: string | null) {
  return formatPrintDate(value, "long");
}

export function formatPrintShortDate(value: string | null) {
  return formatPrintDate(value, "2-digit");
}

export function formatSexo(value: string | null | undefined) {
  if (value === "M") return "Masculino";
  if (value === "F") return "Feminino";
  return "-";
}

/** Shared A4 layout: header with logo, patient meta grid, signature, footer. */
export const printDocumentStyles = `
@page { margin: 20mm; }
* { box-sizing: border-box; }
body {
  margin: 0;
  color: #172033;
  background: #f8fafc;
  font-family: Arial, Helvetica, sans-serif;
  line-height: 1.5;
}
.page {
  width: min(210mm, calc(100vw - 32px));
  min-height: 297mm;
  margin: 24px auto;
  padding: 22mm 20mm;
  background: #ffffff;
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.12);
}
.eyebrow {
  margin: 0 0 8px;
  color: #0891b2;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.doc-header {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  align-items: flex-start;
  margin-bottom: 28px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 14px;
}
.logo {
  width: 56px;
  height: 56px;
  object-fit: contain;
}
.clinic-name {
  margin: 0;
  color: #0f172a;
  font-size: 16px;
  font-weight: 700;
}
.issued-place {
  margin: 0;
  color: #64748b;
  font-size: 12px;
  text-align: right;
}
h1 {
  margin: 0;
  color: #0f172a;
  font-size: 24px;
  line-height: 1.2;
}
.meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin: 28px 0;
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #f8fafc;
}
.label {
  display: block;
  color: #64748b;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
.value {
  display: block;
  margin-top: 4px;
  color: #1e293b;
  font-size: 14px;
  font-weight: 600;
}
.content {
  min-height: 420px;
  color: #1f2937;
  font-size: 15px;
  white-space: normal;
}
.content h2,
.content h3,
.content h4,
.content h5 {
  margin: 18px 0 8px;
  color: #0f172a;
  font-size: 16px;
  line-height: 1.35;
}
.content p {
  margin: 0 0 10px;
}
.content ul,
.content ol {
  margin: 0 0 14px 22px;
  padding: 0;
}
.content li {
  margin: 4px 0;
}
.content strong {
  color: #0f172a;
}
.content code {
  border-radius: 4px;
  background: #f1f5f9;
  padding: 1px 4px;
  font-family: "Courier New", monospace;
  font-size: 13px;
}
.content .empty {
  color: #94a3b8;
}
.content-title {
  margin: 0 0 12px;
  color: #64748b;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
.signature {
  margin-top: 72px;
  padding-top: 18px;
  border-top: 1px solid #94a3b8;
  width: 320px;
  color: #475569;
  text-align: center;
  font-size: 12px;
}
.disclaimer {
  margin-top: 36px;
  padding-top: 14px;
  border-top: 1px solid #e2e8f0;
  color: #64748b;
  font-size: 11px;
}
@media print {
  body { background: #ffffff; }
  .page {
    width: auto;
    min-height: auto;
    margin: 0;
    padding: 0;
    box-shadow: none;
  }
}
`;

/** Opens the HTML in a new window and triggers the print dialog (Save as PDF). */
export function printHtml(html: string) {
  const printWindow = window.open("", "_blank", "width=900,height=700");
  if (!printWindow) return false;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  window.setTimeout(() => {
    printWindow.print();
  }, 250);
  return true;
}
