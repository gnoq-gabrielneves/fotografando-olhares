"use client";

import {
  classificacaoRDBadge,
  classificacaoRDLabel,
} from "@/features/laudos/lib/laudo-clinico";
import {
  CLASSIFICACOES_RD_OLHO,
  type ClassificacaoRDOlho,
} from "@/shared/types";

type Props = {
  titulo: string;
  sigla: "OD" | "OE";
  classificacao: ClassificacaoRDOlho | null;
  edemaMacular: boolean;
  erro?: string;
  disabled?: boolean;
  onClassificacaoChange: (value: ClassificacaoRDOlho) => void;
  onEdemaMacularChange: (value: boolean) => void;
};

export function OlhoAvaliacaoCard({
  titulo,
  sigla,
  classificacao,
  edemaMacular,
  erro,
  disabled,
  onClassificacaoChange,
  onEdemaMacularChange,
}: Props) {
  const edemaId = `edema-macular-${sigla.toLowerCase()}`;

  return (
    <fieldset className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <legend className="sr-only">{titulo}</legend>
      <div className="flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-md border border-cyan-100 bg-white text-xs font-semibold text-cyan-700">
          {sigla}
        </span>
        <span className="text-sm font-semibold text-slate-800">{titulo}</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {CLASSIFICACOES_RD_OLHO.map((value) => {
          const isActive = classificacao === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => onClassificacaoChange(value)}
              disabled={disabled}
              aria-pressed={isActive}
              className={`min-h-10 rounded-md border px-2 py-2 text-xs font-medium transition-all ${
                isActive
                  ? classificacaoRDBadge[value]
                  : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700"
              }`}
            >
              {classificacaoRDLabel[value]}
            </button>
          );
        })}
      </div>

      <label
        htmlFor={edemaId}
        className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"
      >
        <input
          id={edemaId}
          type="checkbox"
          checked={edemaMacular}
          disabled={disabled || classificacao === "nao_gradavel"}
          onChange={(e) => onEdemaMacularChange(e.target.checked)}
          className="size-4 rounded border-slate-300 accent-cyan-600"
        />
        Edema macular presente
      </label>

      {erro ? <p className="text-xs text-red-600">{erro}</p> : null}
    </fieldset>
  );
}
