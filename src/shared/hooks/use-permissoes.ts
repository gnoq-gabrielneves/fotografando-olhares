"use client";

import type { UserRole } from "@/shared/types";
import { useProfile } from "./use-profile";

const GESTAO: UserRole[] = ["admin", "developer"];
const LAUDO: UserRole[] = ["admin", "developer", "laudador"];

/**
 * O que o usuário atual pode fazer na interface. Serve para esconder botões;
 * quem bloqueia de verdade continua sendo o banco (RLS) e as server actions.
 * Enquanto o perfil carrega, tudo fica `false` para não piscar botões.
 */
export function usePermissoes() {
  const { user, profile, isLoading } = useProfile();
  const role = profile?.role;
  const isGestao = !!role && GESTAO.includes(role);

  return {
    isLoading,
    role,
    /** Fila, novo laudo, editar laudo. */
    podeLaudar: !!role && LAUDO.includes(role),
    podeExcluirLaudo: isGestao,
    podeExcluirPaciente: isGestao,
    /** Admin edita qualquer paciente; extensionista só os que cadastrou (mesma regra do RLS). */
    podeEditarPaciente: (extensionistaId: string | null | undefined) =>
      isGestao ||
      (role === "extensionista" && !!user?.id && extensionistaId === user.id),
  };
}
