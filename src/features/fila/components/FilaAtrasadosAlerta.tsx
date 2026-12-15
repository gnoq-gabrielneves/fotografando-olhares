"use client";

import { useProfile } from "@/shared/hooks/use-profile";
import { AlarmClock, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useResumoFila } from "../hooks/use-fila";

/** Aviso na home quando há pacientes que passaram do prazo de laudo. */
export function FilaAtrasadosAlerta() {
  const { profile } = useProfile();
  const { data } = useResumoFila();
  const podeLaudar = profile?.role && profile.role !== "extensionista";

  if (!podeLaudar || !data || data.atrasados === 0) return null;

  return (
    <Link
      href="/fila"
      className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 shadow-sm transition-colors hover:bg-rose-100"
    >
      <AlarmClock className="size-5 shrink-0 text-rose-600" />
      <span className="flex-1">
        <strong>
          {data.atrasados} paciente{data.atrasados === 1 ? "" : "s"}
        </strong>{" "}
        com laudo atrasado (prazo de {data.prazoDias} dias) de {data.total} na
        fila.
      </span>
      <span className="inline-flex items-center gap-1 font-medium">
        Abrir fila
        <ArrowRight className="size-4" />
      </span>
    </Link>
  );
}
