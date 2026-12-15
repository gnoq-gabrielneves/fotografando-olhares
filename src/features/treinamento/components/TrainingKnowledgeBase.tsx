"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Search } from "lucide-react";
import { Input } from "@/shared/components/ui/input";
import {
  classificacaoRDBadge,
  classificacaoRDLabel,
  condutaBadge,
  condutaLabel,
  MESES_ATE_RETORNO,
} from "@/features/laudos/lib/laudo-clinico";
import {
  PATIENT_STATUS_DESCRIPTIONS,
  TRAINING_FORMULAS,
  TRAINING_WORKFLOWS,
} from "@/shared/lib/clinical/rules";
import {
  getPacienteStatusBadge,
  getPacienteStatusLabel,
} from "@/shared/lib/utils/paciente-status";
import { useEnabledClinicalModule } from "@/shared/hooks/use-enabled-clinical-module";
import { cn } from "@/shared/lib/utils";
import {
  CLASSIFICACOES_RD_OLHO,
  PACIENTE_STATUS_OPERACIONAIS,
  type ClassificacaoRDOlho,
  type CondutaLaudo,
  type PacienteStatusOperacional,
} from "@/shared/types";
import {
  CLASSIFICACAO_DESCRICAO,
  CONDUTA_QUANDO,
  ORDEM_CONDUTAS,
  PAPEIS,
  type PapelInfo,
} from "../lib/conteudo";

type TrainingSection = "fluxo" | "classificacao" | "status" | "papeis" | "calculos";

type SearchableItem =
  | {
      section: "fluxo";
      key: string;
      title: string;
      body: string;
      icon: (typeof TRAINING_WORKFLOWS)[number]["icon"];
      items: string[];
    }
  | {
      section: "classificacao";
      key: string;
      title: string;
      body: string;
      kind: "classe";
      classe: ClassificacaoRDOlho;
    }
  | {
      section: "classificacao";
      key: string;
      title: string;
      body: string;
      kind: "conduta";
      conduta: CondutaLaudo;
    }
  | {
      section: "status";
      key: PacienteStatusOperacional;
      title: string;
      body: string;
      status: PacienteStatusOperacional;
    }
  | {
      section: "papeis";
      key: string;
      title: string;
      body: string;
      papel: PapelInfo;
    }
  | {
      section: "calculos";
      key: string;
      title: string;
      body: string;
      icon: (typeof TRAINING_FORMULAS)[number]["icon"];
    };

type ItemOf<S extends TrainingSection> = Extract<SearchableItem, { section: S }>;

const sectionOptions = [
  { value: "fluxo", label: "Fluxo" },
  { value: "classificacao", label: "Classificação e conduta", oftalmo: true },
  { value: "status", label: "Status" },
  { value: "papeis", label: "Papéis" },
  { value: "calculos", label: "Cálculos" },
] as const satisfies readonly {
  value: TrainingSection;
  label: string;
  oftalmo?: boolean;
}[];

function prazoConduta(conduta: CondutaLaudo) {
  const meses = MESES_ATE_RETORNO[conduta];
  return `${meses} ${meses === 1 ? "mês" : "meses"}`;
}

const searchableItems: SearchableItem[] = [
  ...TRAINING_WORKFLOWS.map((workflow) => ({
    section: "fluxo" as const,
    key: workflow.title,
    title: workflow.title,
    body: workflow.items.join(" "),
    icon: workflow.icon,
    items: workflow.items,
  })),
  ...CLASSIFICACOES_RD_OLHO.map((classe) => ({
    section: "classificacao" as const,
    kind: "classe" as const,
    key: `classe-${classe}`,
    title: classificacaoRDLabel[classe],
    body: CLASSIFICACAO_DESCRICAO[classe],
    classe,
  })),
  ...ORDEM_CONDUTAS.map((conduta) => ({
    section: "classificacao" as const,
    kind: "conduta" as const,
    key: `conduta-${conduta}`,
    title: condutaLabel[conduta],
    body: `${CONDUTA_QUANDO[conduta]} Retorno em ${prazoConduta(conduta)}.`,
    conduta,
  })),
  ...PACIENTE_STATUS_OPERACIONAIS.map((status) => ({
    section: "status" as const,
    key: status,
    title: getPacienteStatusLabel(status),
    body: PATIENT_STATUS_DESCRIPTIONS[status],
    status,
  })),
  ...PAPEIS.map((papel) => ({
    section: "papeis" as const,
    key: papel.role,
    title: papel.nome,
    body: papel.pode.join(" "),
    papel,
  })),
  ...TRAINING_FORMULAS.map((formula) => ({
    section: "calculos" as const,
    key: formula.name,
    title: formula.name,
    body: formula.value,
    icon: formula.icon,
  })),
];

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function FlowCard({ item }: { item: ItemOf<"fluxo"> }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-100 bg-cyan-50">
          <item.icon className="h-4 w-4 text-cyan-700" />
        </div>
        <h3 className="text-sm font-semibold text-slate-800">{item.title}</h3>
      </div>
      <ul className="space-y-3">
        {item.items.map((entry) => (
          <li key={entry} className="flex gap-2 text-sm text-slate-600">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-700" />
            <span>{entry}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

function ClassificacaoSection({ items }: { items: ItemOf<"classificacao">[] }) {
  const classes = items.filter((item) => item.kind === "classe");
  const condutas = items.filter((item) => item.kind === "conduta");

  return (
    <div className="space-y-4">
      {classes.length > 0 ? (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-800">
              Classificação por olho
            </h3>
            <p className="mt-0.5 text-sm text-slate-500">
              Escala internacional de retinopatia diabética. Classifique OD e OE
              separadamente; edema macular é marcado à parte.
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {classes.map((item) =>
              item.kind === "classe" ? (
                <div
                  key={item.key}
                  className="grid grid-cols-1 gap-2 px-5 py-3 md:grid-cols-[180px_1fr]"
                >
                  <div>
                    <span
                      className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-medium ${classificacaoRDBadge[item.classe]}`}
                    >
                      {item.title}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">{item.body}</p>
                </div>
              ) : null,
            )}
          </div>
        </section>
      ) : null}

      {condutas.length > 0 ? (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-800">
              Conduta sugerida e retorno
            </h3>
            <p className="mt-0.5 text-sm text-slate-500">
              O sistema olha o pior olho e testa as regras de cima para baixo.
              O laudador pode trocar a conduta e a data.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr>
                  <th className="px-5 py-2 font-medium">Conduta</th>
                  <th className="px-5 py-2 font-medium">Quando é sugerida</th>
                  <th className="px-5 py-2 font-medium whitespace-nowrap">
                    Retorno em
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {condutas.map((item) =>
                  item.kind === "conduta" ? (
                    <tr key={item.key}>
                      <td className="px-5 py-3 align-top">
                        <span
                          className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-medium ${condutaBadge[item.conduta]}`}
                        >
                          {item.title}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {CONDUTA_QUANDO[item.conduta]}
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap text-slate-800">
                        {prazoConduta(item.conduta)}
                      </td>
                    </tr>
                  ) : null,
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function StatusSection({ items }: { items: ItemOf<"status">[] }) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="divide-y divide-slate-100">
        {items.map((item) => (
          <div
            key={item.key}
            className="grid grid-cols-1 gap-2 px-5 py-4 md:grid-cols-[180px_1fr]"
          >
            <div>
              <span
                className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-medium ${getPacienteStatusBadge(item.status)}`}
              >
                {item.title}
              </span>
            </div>
            <p className="text-sm text-slate-600">{item.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function PapelCard({ item }: { item: ItemOf<"papeis"> }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold text-slate-800">{item.title}</h3>
      <ul className="space-y-2">
        {item.papel.pode.map((entry) => (
          <li key={entry} className="flex gap-2 text-sm text-slate-600">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-700" />
            <span>{entry}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

function FormulaCard({ item }: { item: ItemOf<"calculos"> }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-2 flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-100 bg-violet-50">
          <item.icon className="h-4 w-4 text-violet-600" />
        </div>
        <h3 className="text-sm font-semibold text-slate-800">{item.title}</h3>
      </div>
      <p className="text-sm text-slate-600">{item.body}</p>
    </article>
  );
}

function SectionContent({
  section,
  items,
}: {
  section: TrainingSection;
  items: SearchableItem[];
}) {
  const of = <S extends TrainingSection>(s: S) =>
    items.filter((item): item is ItemOf<S> => item.section === s);

  switch (section) {
    case "fluxo":
      return (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {of("fluxo").map((item) => (
            <FlowCard key={item.key} item={item} />
          ))}
        </div>
      );
    case "classificacao":
      return <ClassificacaoSection items={of("classificacao")} />;
    case "status":
      return <StatusSection items={of("status")} />;
    case "papeis":
      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {of("papeis").map((item) => (
            <PapelCard key={item.key} item={item} />
          ))}
        </div>
      );
    case "calculos":
      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {of("calculos").map((item) => (
            <FormulaCard key={item.key} item={item} />
          ))}
        </div>
      );
  }
}

export function TrainingKnowledgeBase() {
  const [section, setSection] = useState<TrainingSection>("fluxo");
  const [search, setSearch] = useState("");
  const { isEnabled: hasOftalmo } = useEnabledClinicalModule("oftalmo");
  const term = normalizeSearch(search);

  const visibleSections = useMemo(
    () =>
      sectionOptions.filter((option) => !("oftalmo" in option) || hasOftalmo),
    [hasOftalmo],
  );
  const activeSection = visibleSections.some((option) => option.value === section)
    ? section
    : "fluxo";

  // Com busca, procura em todas as abas e mostra o resultado agrupado.
  const results = useMemo(() => {
    const allowed = new Set<TrainingSection>(
      visibleSections.map((option) => option.value),
    );
    return searchableItems.filter(
      (item) =>
        allowed.has(item.section) &&
        (!term || normalizeSearch(`${item.title} ${item.body}`).includes(term)),
    );
  }, [term, visibleSections]);

  const sectionsToShow = term
    ? visibleSections.filter((option) =>
        results.some((item) => item.section === option.value),
      )
    : visibleSections.filter((option) => option.value === activeSection);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Seções do treinamento"
          className={cn(
            "inline-flex w-full flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm sm:w-fit",
            term && "opacity-50",
          )}
        >
          {visibleSections.map((option) => {
            const selected = !term && activeSection === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setSection(option.value);
                  setSearch("");
                }}
                className={cn(
                  "h-8 flex-1 rounded-lg px-3 text-sm font-medium transition-colors sm:flex-none",
                  selected
                    ? "bg-cyan-700 text-white"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-800",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar em todo o treinamento"
            aria-label="Buscar em todo o treinamento"
            className="h-10 bg-white pl-9"
          />
        </div>
      </div>

      {term && results.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
          Nada encontrado para “{search.trim()}”.
        </div>
      ) : null}

      {sectionsToShow.map((option) => (
        <section key={option.value} className="space-y-3">
          {term ? (
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {option.label}
            </h2>
          ) : null}
          <SectionContent
            section={option.value}
            items={results.filter((item) => item.section === option.value)}
          />
        </section>
      ))}
    </div>
  );
}
