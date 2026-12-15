"use client";

import {
  calcularRetorno,
  condutaBadge,
  condutaLabel,
  sugerirConduta,
  sugerirResultado,
  type AvaliacaoOlhos,
} from "@/features/laudos/lib/laudo-clinico";
import {
  atualizarLaudo,
  type LaudoDetalhe,
} from "@/features/laudos/services/laudo.services";
import { Button } from "@/shared/components/ui/button";
import {
  formatIsoDateToBrazilian,
  parseBrazilianDateToIso,
} from "@/shared/lib/format/date";
import { queryKeys } from "@/shared/lib/query/keys";
import {
  CONDUTAS_LAUDO,
  type ClassificacaoRDOlho,
  type CondutaLaudo,
  type ResultadoRD,
} from "@/shared/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IMaskInput } from "react-imask";
import { toast } from "sonner";
import { criarLaudo, type NovoLaudoInput } from "../../services/pacientes.services";
import { OlhoAvaliacaoCard } from "./OlhoAvaliacaoCard";

type FormData = AvaliacaoOlhos & {
  resultado_rd: ResultadoRD | "";
  conduta: CondutaLaudo | "";
  retorno_em: string;
  data_laudo: string;
  dilatacao: string;
  descricao: string;
};

/** Campos que o formulário preenche sozinho até o laudador mexer neles. */
type CamposSugeridos = "resultado_rd" | "conduta" | "retorno_em";
type EditadoManualmente = Record<CamposSugeridos, boolean>;

type Props = {
  pacienteId: string;
  laudo?: LaudoDetalhe;
  /** Para onde voltar depois de salvar ou cancelar. Padrão: página do paciente. */
  returnTo?: string;
};

const resultados: { value: ResultadoRD; activeClass: string }[] = [
  {
    value: "Exame de retinografia normal",
    activeClass: "bg-emerald-50 border-emerald-500 text-emerald-700",
  },
  {
    value: "Retinopatia diabética não proliferativa",
    activeClass: "bg-amber-50 border-amber-500 text-amber-800",
  },
  {
    value: "Retinopatia diabética proliferativa",
    activeClass: "bg-rose-50 border-rose-500 text-rose-700",
  },
  {
    value: "Retinopatia hipertensiva",
    activeClass: "bg-sky-50 border-sky-500 text-sky-700",
  },
  {
    value: "Outras alterações",
    activeClass: "bg-violet-50 border-violet-500 text-violet-700",
  },
  {
    value: "Qualidade da imagem ruim",
    activeClass: "bg-slate-100 border-slate-400 text-slate-600",
  },
];

const inputClass =
  "w-full bg-white border border-slate-200 text-slate-800 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 rounded-md px-3 h-10 text-sm outline-none";
const labelClass = "text-slate-600 text-xs mb-1.5 block";
const sectionTitleClass = "text-sm font-semibold text-slate-800";

function formInicial(laudo?: LaudoDetalhe): FormData {
  return {
    classificacao_od: laudo?.classificacao_od ?? null,
    classificacao_oe: laudo?.classificacao_oe ?? null,
    edema_macular_od: laudo?.edema_macular_od ?? false,
    edema_macular_oe: laudo?.edema_macular_oe ?? false,
    resultado_rd: laudo?.resultado_rd ?? "",
    conduta: laudo?.conduta ?? "",
    retorno_em: laudo?.retorno_em ?? "",
    data_laudo: laudo?.data_laudo ?? "",
    dilatacao: laudo?.dilatacao ?? "",
    descricao: laudo?.descricao ?? "",
  };
}

/**
 * Recalcula resultado, conduta e retorno a partir da avaliação por olho,
 * sem sobrescrever o que o laudador escolheu à mão.
 */
function aplicarSugestoes(
  form: FormData,
  editado: EditadoManualmente,
): FormData {
  const next = { ...form };

  if (!editado.resultado_rd) {
    next.resultado_rd = sugerirResultado(next) ?? next.resultado_rd;
  }
  if (!editado.conduta) {
    next.conduta = sugerirConduta(next) ?? next.conduta;
  }
  if (!editado.retorno_em && next.conduta && next.data_laudo) {
    next.retorno_em = calcularRetorno(next.data_laudo, next.conduta);
  }

  return next;
}

function camposAlterados(form: FormData, inicial: FormData) {
  return (Object.keys(form) as (keyof FormData)[]).some(
    (key) => form[key] !== inicial[key],
  );
}

export function LaudoForm({ pacienteId, laudo, returnTo }: Props) {
  const voltarPara = returnTo ?? `/pacientes/${pacienteId}`;
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEditing = Boolean(laudo);
  const isLaudoLegado =
    isEditing && !laudo?.classificacao_od && !laudo?.classificacao_oe;

  const [inicial] = useState(() => formInicial(laudo));
  const [form, setForm] = useState<FormData>(inicial);
  const [editado, setEditado] = useState<EditadoManualmente>({
    resultado_rd: isEditing,
    conduta: isEditing,
    retorno_em: isEditing,
  });
  const [dataLaudoDisplay, setDataLaudoDisplay] = useState(
    formatIsoDateToBrazilian(laudo?.data_laudo) ?? "",
  );
  const [retornoDisplay, setRetornoDisplay] = useState(
    formatIsoDateToBrazilian(laudo?.retorno_em) ?? "",
  );
  const [erros, setErros] = useState<Partial<Record<keyof FormData, string>>>(
    {},
  );

  const { mutate, isPending } = useMutation({
    mutationFn: ({ paciente_id, ...changes }: NovoLaudoInput) =>
      isEditing && laudo
        ? atualizarLaudo(laudo.id, changes)
        : criarLaudo({ paciente_id, ...changes }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.pacientes.byId(pacienteId),
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.pacientes.all }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.laudos.byPaciente(pacienteId),
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.laudos.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.fila.all }),
        laudo
          ? queryClient.invalidateQueries({
              queryKey: queryKeys.laudos.byId(laudo.id),
            })
          : Promise.resolve(),
        queryClient.invalidateQueries({ queryKey: queryKeys.home.metricas }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.home.ultimosPacientes,
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.relatorios.geral }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.relatorios.distribuicaoResultados,
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.relatorios.laudosPorMes,
        }),
      ]);
      toast.success(
        isEditing
          ? "Laudo atualizado com sucesso!"
          : "Laudo registrado com sucesso!",
      );
      router.push(voltarPara);
    },
    onError: (error) => {
      toast.error(isEditing ? "Erro ao atualizar laudo" : "Erro ao registrar laudo", {
        description: error.message,
      });
    },
  });

  function atualizar(changes: Partial<FormData>, manual: Partial<EditadoManualmente> = {}) {
    const nextEditado = { ...editado, ...manual };
    const next = aplicarSugestoes({ ...form, ...changes }, nextEditado);

    setEditado(nextEditado);
    setForm(next);
    if (next.retorno_em !== form.retorno_em && !("retorno_em" in changes)) {
      setRetornoDisplay(formatIsoDateToBrazilian(next.retorno_em) ?? "");
    }
    setErros((prev) => {
      const limpos = { ...prev };
      for (const key of Object.keys(changes) as (keyof FormData)[]) {
        delete limpos[key];
      }
      return limpos;
    });
  }

  function setClassificacao(
    olho: "od" | "oe",
    value: ClassificacaoRDOlho,
  ) {
    const edemaKey = olho === "od" ? "edema_macular_od" : "edema_macular_oe";
    atualizar({
      [`classificacao_${olho}`]: value,
      // Imagem não gradável não permite avaliar a mácula.
      ...(value === "nao_gradavel" ? { [edemaKey]: false } : {}),
    });
  }

  function validar() {
    const novosErros: Partial<Record<keyof FormData, string>> = {};
    const exigeOlhos = !isLaudoLegado;

    if (exigeOlhos && !form.classificacao_od) {
      novosErros.classificacao_od = "Classifique o olho direito";
    }
    if (exigeOlhos && !form.classificacao_oe) {
      novosErros.classificacao_oe = "Classifique o olho esquerdo";
    }
    if (!form.resultado_rd) novosErros.resultado_rd = "Selecione o resultado";
    if (!form.data_laudo) novosErros.data_laudo = "Informe a data do laudo";
    if (exigeOlhos && !form.conduta) novosErros.conduta = "Selecione a conduta";
    return novosErros;
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const novosErros = validar();
    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    const temClassificacao = Boolean(form.classificacao_od || form.classificacao_oe);

    mutate({
      paciente_id: pacienteId,
      resultado_rd: form.resultado_rd as ResultadoRD,
      data_laudo: form.data_laudo || undefined,
      dilatacao: form.dilatacao || undefined,
      descricao: form.descricao || undefined,
      classificacao_od: form.classificacao_od,
      classificacao_oe: form.classificacao_oe,
      edema_macular_od: temClassificacao ? form.edema_macular_od : null,
      edema_macular_oe: temClassificacao ? form.edema_macular_oe : null,
      conduta: form.conduta || null,
      retorno_em: form.retorno_em || null,
    });
  }

  const isDirty = camposAlterados(form, inicial);

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <section className="space-y-3">
        <div>
          <h2 className={sectionTitleClass}>Avaliação por olho</h2>
          <p className="text-xs text-slate-500">
            Classificação internacional de retinopatia diabética.
            {isLaudoLegado
              ? " Este laudo foi registrado antes da avaliação por olho; preencher é opcional."
              : ""}
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <OlhoAvaliacaoCard
            titulo="Olho direito"
            sigla="OD"
            classificacao={form.classificacao_od}
            edemaMacular={form.edema_macular_od}
            erro={erros.classificacao_od}
            disabled={isPending}
            onClassificacaoChange={(value) => setClassificacao("od", value)}
            onEdemaMacularChange={(value) =>
              atualizar({ edema_macular_od: value })
            }
          />
          <OlhoAvaliacaoCard
            titulo="Olho esquerdo"
            sigla="OE"
            classificacao={form.classificacao_oe}
            edemaMacular={form.edema_macular_oe}
            erro={erros.classificacao_oe}
            disabled={isPending}
            onClassificacaoChange={(value) => setClassificacao("oe", value)}
            onEdemaMacularChange={(value) =>
              atualizar({ edema_macular_oe: value })
            }
          />
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className={sectionTitleClass}>Conduta</h2>
          {!editado.conduta && form.conduta ? (
            <span className="inline-flex items-center gap-1 text-xs text-cyan-700">
              <Sparkles className="size-3.5" />
              Sugerida pelo pior olho
            </span>
          ) : null}
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {CONDUTAS_LAUDO.map((value) => {
            const isActive = form.conduta === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => atualizar({ conduta: value }, { conduta: true })}
                disabled={isPending}
                aria-pressed={isActive}
                className={`min-h-11 rounded-lg border px-3 py-2 text-left text-sm font-medium transition-all ${
                  isActive
                    ? condutaBadge[value]
                    : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700"
                }`}
              >
                {condutaLabel[value]}
              </button>
            );
          })}
        </div>
        {erros.conduta ? (
          <p className="text-xs text-red-600">{erros.conduta}</p>
        ) : null}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className={sectionTitleClass}>Resultado resumido *</h2>
          {!editado.resultado_rd && form.resultado_rd ? (
            <span className="inline-flex items-center gap-1 text-xs text-cyan-700">
              <Sparkles className="size-3.5" />
              Sugerido pela avaliação
            </span>
          ) : null}
        </div>
        <p className="text-xs text-slate-500">
          Usado nos relatórios. Troque se houver retinopatia hipertensiva ou
          outra alteração.
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {resultados.map((r) => {
            const isActive = form.resultado_rd === r.value;
            return (
              <button
                key={r.value}
                type="button"
                onClick={() =>
                  atualizar({ resultado_rd: r.value }, { resultado_rd: true })
                }
                disabled={isPending}
                aria-pressed={isActive}
                className={`min-h-11 rounded-lg text-sm font-medium border transition-all px-2 ${
                  isActive
                    ? r.activeClass
                    : "bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700"
                }`}
              >
                {r.value}
              </button>
            );
          })}
        </div>
        {erros.resultado_rd && (
          <p className="text-red-600 text-xs mt-1">{erros.resultado_rd}</p>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor="laudo-data-do-laudo" className={labelClass}>Data do laudo *</label>
          <IMaskInput
            id="laudo-data-do-laudo"
            mask="00/00/0000"
            placeholder="DD/MM/AAAA"
            value={dataLaudoDisplay}
            className={inputClass}
            onAccept={(value: string) => {
              setDataLaudoDisplay(value);
              atualizar({
                data_laudo:
                  value.length === 10 ? parseBrazilianDateToIso(value) : "",
              });
            }}
          />
          {erros.data_laudo && (
            <p className="text-red-600 text-xs mt-1">{erros.data_laudo}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="laudo-retorno-atendimento-ate" className={labelClass}>Retorno / atendimento até</label>
          <IMaskInput
            id="laudo-retorno-atendimento-ate"
            mask="00/00/0000"
            placeholder="DD/MM/AAAA"
            value={retornoDisplay}
            className={inputClass}
            onAccept={(value: string) => {
              if (value === retornoDisplay) return;
              setRetornoDisplay(value);
              atualizar(
                {
                  retorno_em:
                    value.length === 10 ? parseBrazilianDateToIso(value) : "",
                },
                { retorno_em: true },
              );
            }}
          />
          <p className="text-xs text-slate-500">
            Calculado pela conduta a partir da data do laudo.
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="laudo-dilatacao" className={labelClass}>Dilatação</label>
          <IMaskInput
            id="laudo-dilatacao"
            mask="0x"
            placeholder="Ex: 3x"
            value={form.dilatacao}
            className={inputClass}
            onAccept={(value: string) => atualizar({ dilatacao: value })}
          />
        </div>
      </section>

      <section className="space-y-1.5">
        <label htmlFor="laudo-descricao-outras-alteracoes" className={labelClass}>Descrição / outras alterações</label>
        <textarea
          id="laudo-descricao-outras-alteracoes"
          value={form.descricao}
          onChange={(e) => atualizar({ descricao: e.target.value })}
          placeholder="Descreva os achados do laudo..."
          rows={5}
          className="w-full bg-white border border-slate-200 text-slate-800 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 rounded-md px-3 py-2.5 text-sm resize-none outline-none"
        />
      </section>

      <p className="text-xs text-slate-500">
        {isPending
          ? isEditing
            ? "Atualizando laudo..."
            : "Salvando laudo..."
          : isDirty
            ? "Laudo com alterações prontas para salvar."
            : "Classifique os dois olhos e informe a data do laudo."}
      </p>

      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(voltarPara)}
          className="flex-1 h-11 bg-transparent border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={isPending || !isDirty}
          className="flex-1 h-11 bg-cyan-700 hover:bg-cyan-800 text-white font-medium"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {isEditing ? "Atualizando..." : "Salvando..."}
            </>
          ) : (
            isEditing ? "Atualizar laudo" : "Salvar laudo"
          )}
        </Button>
      </div>
    </form>
  );
}
