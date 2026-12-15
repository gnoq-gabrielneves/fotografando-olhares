import "server-only";
import { requireUser } from "@/shared/lib/supabase/auth";
import { createClient } from "@/shared/lib/supabase/server";
import type { UserRole } from "@/shared/types";

export type RoleProfile = {
  role: UserRole | null;
  organization_id: string | null;
};

/**
 * Garante que o usuário logado tem um dos papéis permitidos. Usado no começo
 * das server actions antes de qualquer operação com o cliente admin.
 */
export async function requireRole(
  allowedRoles: readonly UserRole[],
  deniedMessage = "Sem permissão",
) {
  const supabase = await createClient();
  const user = await requireUser(supabase);

  const { data, error } = await supabase
    .from("profiles")
    .select("role, organization_id")
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw new Error(error.message);

  const profile = data as RoleProfile | null;
  if (!profile?.role || !allowedRoles.includes(profile.role)) {
    throw new Error(deniedMessage);
  }

  return { supabase, user, profile };
}
