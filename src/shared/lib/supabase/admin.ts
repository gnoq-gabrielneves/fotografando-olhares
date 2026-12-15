import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Cliente Supabase com a service role key. Ignora RLS, então só pode ser usado
 * no servidor e depois de verificar a permissão de quem está chamando.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error("Variáveis de ambiente do Supabase não configuradas");
  }

  return createClient(url, serviceRoleKey);
}

export type AdminClient = ReturnType<typeof createAdminClient>;
