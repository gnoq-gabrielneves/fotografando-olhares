"use client";

import { MetricCard } from "@/shared/components/metrics/MetricCard";
import { PageHeader } from "@/shared/components/PageHeader/PageHeader";
import { EmptyState, QueryErrorState } from "@/shared/components/states/EmptyState";
import { Button } from "@/shared/components/ui/button";
import { useProfile } from "@/shared/hooks/use-profile";
import { AlarmClock, CheckCircle2, Inbox, ListOrdered, Loader2, Play, Timer } from "lucide-react";
import { PacientesPaginacao } from "@/features/pacientes/components/PacientesPaginacao";
import Link from "next/link";
import { useState } from "react";
import {
  useFilaLaudos,
  useLiberarReserva,
  useReservarPaciente,
} from "../hooks/use-fila";
import { FILA_PAGE_SIZE } from "../services/fila.services";
import { FilaLaudosTabela } from "./FilaLaudosTabela";

export function FilaLaudos() {
  const { user, profile } = useProfile();
  const [requestedPage, setPage] = useState(1);
  const { data, error, isError, isLoading } = useFilaLaudos(requestedPage);
  // A fila encolhe enquanto outros laudam: não deixa a página passar do fim.
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / FILA_PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);
  if (page !== requestedPage) setPage(page);
  const reservar = useReservarPaciente();
  const liberar = useLiberarReserva();
  const canManage = profile?.role === "admin" || profile?.role === "developer";
  const isReservandoProximo = reservar.isPending && reservar.variables === undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={ListOrdered}
        title="Fila de laudos"
        description="Pacientes esperando laudo, do mais antigo para o mais novo"
        actions={
          <Button
            onClick={() => reservar.mutate(undefined)}
            disabled={reservar.isPending || data?.total === 0}
            className="gap-2 bg-cyan-600 text-white hover:bg-cyan-500"
          >
            {isReservandoProximo ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Play className="size-4" />
            )}
            Próximo paciente
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="Na fila"
          value={data?.total ?? 0}
          icon={Inbox}
          tone="cyan"
          sublabel="Pacientes sem laudo"
          loading={isLoading}
          compact
        />
        <MetricCard
          label="Atrasados"
          value={data?.atrasados ?? 0}
          icon={AlarmClock}
          tone="red"
          sublabel="Passaram do prazo"
          urgent={(data?.atrasados ?? 0) > 0}
          loading={isLoading}
          compact
        />
        <MetricCard
          label="Prazo para laudo"
          value={`${data?.prazoDias ?? "-"} dias`}
          icon={Timer}
          tone="violet"
          sublabel={
            canManage ? (
              <Link href="/configuracoes" className="text-cyan-700 hover:underline">
                Alterar em Configurações
              </Link>
            ) : (
              "Definido pela organização"
            )
          }
          loading={isLoading}
          compact
        />
      </div>

      {isError ? (
        <QueryErrorState message={error.message} />
      ) : isLoading ? (
        <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white shadow-sm" />
      ) : !data || data.pacientes.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="Fila vazia"
          description="Nenhum paciente esperando laudo agora."
          className="min-h-[240px]"
        />
      ) : (
        <>
          <FilaLaudosTabela
            pacientes={data.pacientes}
            prazoDias={data.prazoDias}
            currentUserId={user?.id}
            canReleaseAny={canManage}
            pendingPacienteId={reservar.isPending ? reservar.variables : undefined}
            onLaudar={(pacienteId) => reservar.mutate(pacienteId)}
            onLiberar={(pacienteId) => liberar.mutate(pacienteId)}
          />
          <PacientesPaginacao
            page={page}
            pageSize={FILA_PAGE_SIZE}
            total={data.total}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
