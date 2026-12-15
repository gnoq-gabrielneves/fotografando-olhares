"use client";

import { queryKeys } from "@/shared/lib/query/keys";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  getFilaLaudos,
  getResumoFila,
  liberarReservaLaudo,
  reservarPacienteParaLaudo,
} from "../services/fila.services";

/** A fila muda quando outros laudadores trabalham: recarrega a cada minuto. */
const FILA_REFETCH_MS = 60_000;

export function useFilaLaudos(page: number, pageSize: number) {
  return useQuery({
    queryKey: queryKeys.fila.lista(page, pageSize),
    queryFn: () => getFilaLaudos(page, pageSize),
    refetchInterval: FILA_REFETCH_MS,
    placeholderData: keepPreviousData,
  });
}

export function useResumoFila() {
  return useQuery({
    queryKey: queryKeys.fila.resumo,
    queryFn: getResumoFila,
  });
}

/**
 * Reserva um paciente e abre o formulário de laudo dele. Sem pacienteId,
 * pega o próximo da fila.
 */
export function useReservarPaciente() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (pacienteId?: string) => reservarPacienteParaLaudo(pacienteId),
    onSuccess: async (reservadoId, pacienteId) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.fila.all });

      if (!reservadoId) {
        toast.info(
          pacienteId
            ? "Esse paciente já está reservado por outro laudador."
            : "Nenhum paciente livre na fila agora.",
        );
        return;
      }

      router.push(`/pacientes/${reservadoId}/laudo?origem=fila`);
    },
    onError: (error: Error) => {
      toast.error("Não foi possível reservar o paciente", {
        description: error.message,
      });
    },
  });
}

export function useLiberarReserva() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: liberarReservaLaudo,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.fila.all });
      toast.success("Reserva liberada");
    },
    onError: (error: Error) => {
      toast.error("Não foi possível liberar a reserva", {
        description: error.message,
      });
    },
  });
}
