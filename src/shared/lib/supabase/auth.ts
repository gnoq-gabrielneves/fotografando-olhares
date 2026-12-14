import type { SupabaseClient } from "@supabase/supabase-js";

/** Retorna o usuário logado ou lança "Não autenticado". */
export async function requireUser(supabase: SupabaseClient) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Não autenticado");
  return user;
}
