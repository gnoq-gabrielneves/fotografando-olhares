"use client";

import { MetricCard } from "@/shared/components/metrics/MetricCard";
import { PageHeader } from "@/shared/components/PageHeader/PageHeader";
import { EmptyState, QueryErrorState } from "@/shared/components/states/EmptyState";
import { Button } from "@/shared/components/ui/button";
import { useFitPageSize } from "@/shared/hooks/use-fit-page-size";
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

/** Alturas em px usadas para calcular quantas linhas cabem na tela. */
const LINHA_ESTIMADA = 58;
const CABECALHO_TABELA = 45;
/** Paginação (32) + espaçamento (16) + padding inferior da página (28). */
const ESPACO_ABAIXO = 76;
import { FilaLaudosTabela } from "./FilaLaudosTabela";

export function FilaLaudos() {
  const { user, profile } = useProfile();
  const [listaRef, pageSize] = useFitPageSize<HTMLDivElement>({
    estimatedRowHeight: LINHA_ESTIMADA,
    headerHeight: CABECALHO_TABELA,
    reservedBelow: ESPACO_ABAIXO,
  });
  const [requestedPage, setPage] = useState(1);
  const { data, error, isError, isLoading } = useFilaLaudos(requestedPage, pageSize);
  // A fila encolhe enquanto outros laudam e a página muda de tamanho com a
  // janela: não deixa a página passar do fim.
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / pageSize));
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
            className="gap-2 bg-cyan-700 text-white hover:bg-cyan-800"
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

      <div ref={listaRef} className="space-y-4">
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
            pageSize={pageSize}
            total={data.total}
            onPageChange={setPage}
          />
        </>
      )}
      </div>
    </div>
  );
}
