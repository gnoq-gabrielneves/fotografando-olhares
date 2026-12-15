"use client";

import { Button } from "@/shared/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { formatDateTimeToBrazilian } from "@/shared/lib/format/date";
import { formatDisplayTextOrDash } from "@/shared/lib/format/text";
import {
  getPacienteStatusBadge,
  getPacienteStatusLabel,
} from "@/shared/lib/utils/paciente-status";
import { cn } from "@/shared/lib/utils";
import { Loader2, LockKeyhole, Unlock } from "lucide-react";
import { calcularPrazoLaudo } from "../lib/prazo-laudo";
import { isReservaAtiva, type PacienteNaFila } from "../services/fila.services";
import { PrazoBadge } from "./PrazoBadge";

type Props = {
  pacientes: PacienteNaFila[];
  prazoDias: number;
  currentUserId?: string;
  canReleaseAny: boolean;
  pendingPacienteId?: string;
  onLaudar: (pacienteId: string) => void;
  onLiberar: (pacienteId: string) => void;
};

type EstadoReserva = "livre" | "minha" | "outro";

function estadoReserva(
  paciente: PacienteNaFila,
  currentUserId?: string,
): EstadoReserva {
  if (!isReservaAtiva(paciente.laudo_reservado_em)) return "livre";
  return paciente.laudo_reservado_por === currentUserId ? "minha" : "outro";
}

const headClass = "text-slate-500 font-medium";

export function FilaLaudosTabela({
  pacientes,
  prazoDias,
  currentUserId,
  canReleaseAny,
  pendingPacienteId,
  onLaudar,
  onLiberar,
}: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-slate-200 bg-slate-50 hover:bg-transparent">
              <TableHead className={headClass}>Paciente</TableHead>
              <TableHead className={cn(headClass, "hidden md:table-cell")}>
                Local
              </TableHead>
              <TableHead className={cn(headClass, "hidden sm:table-cell")}>
                Cadastro
              </TableHead>
              <TableHead className={headClass}>Prazo</TableHead>
              <TableHead className={cn(headClass, "hidden lg:table-cell")}>
                Status
              </TableHead>
              <TableHead className={cn(headClass, "w-48 text-right")}>
                Ação
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pacientes.map((paciente) => {
              const prazo = calcularPrazoLaudo(paciente.created_at, prazoDias);
              const reserva = estadoReserva(paciente, currentUserId);
              const isPending = pendingPacienteId === paciente.id;

              return (
                <TableRow
                  key={paciente.id}
                  className={cn(
                    "border-slate-200",
                    reserva === "minha" && "bg-cyan-50/60 hover:bg-cyan-50",
                  )}
                >
                  <TableCell className="font-medium text-slate-800">
                    {formatDisplayTextOrDash(paciente.nome_completo)}
                    <span className="block text-xs font-normal text-slate-500">
                      Esperando há {prazo.diasEsperando} dia
                      {prazo.diasEsperando === 1 ? "" : "s"}
                    </span>
                  </TableCell>
                  <TableCell className="hidden text-slate-600 md:table-cell">
                    {formatDisplayTextOrDash(paciente.locais_atendimento?.nome)}
                  </TableCell>
                  <TableCell className="hidden text-slate-600 sm:table-cell">
                    {formatDateTimeToBrazilian(paciente.created_at)}
                  </TableCell>
                  <TableCell>
                    <PrazoBadge prazo={prazo} />
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <span
                      className={cn(
                        "inline-flex rounded-md border px-2 py-1 text-xs font-medium",
                        getPacienteStatusBadge(paciente.status_operacional),
                      )}
                    >
                      {getPacienteStatusLabel(paciente.status_operacional)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      {reserva === "outro" ? (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <LockKeyhole className="size-3.5" />
                          {formatDisplayTextOrDash(
                            paciente.reservado_por?.full_name,
                          )}
                        </span>
                      ) : null}

                      {reserva === "minha" ||
                      (reserva === "outro" && canReleaseAny) ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onLiberar(paciente.id)}
                          className="h-8 px-2 text-slate-500 hover:bg-slate-100"
                          title="Liberar reserva"
                          aria-label="Liberar reserva"
                        >
                          <Unlock className="size-4" />
                        </Button>
                      ) : null}

                      {reserva !== "outro" ? (
                        <Button
                          size="sm"
                          disabled={isPending}
                          onClick={() => onLaudar(paciente.id)}
                          className="h-8 bg-cyan-700 text-white hover:bg-cyan-800"
                        >
                          {isPending ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : reserva === "minha" ? (
                            "Continuar"
                          ) : (
                            "Laudar"
                          )}
                        </Button>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
