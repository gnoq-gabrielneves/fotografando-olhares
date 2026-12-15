import { requireUser } from "@/shared/lib/supabase/auth";
import { createClient } from "@/shared/lib/supabase/client";

export async function atualizarPerfil(input: {
  full_name?: string;
  email?: string;
  password?: string;
  avatar_url?: string;
}) {
  const supabase = createClient();
  const user = await requireUser(supabase);

  if (input.email || input.password) {
    const { error } = await supabase.auth.updateUser({
      email: input.email || undefined,
      password: input.password || undefined,
    });
    if (error) throw new Error(error.message);
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: input.full_name,
      avatar_url: input.avatar_url,
    })
    .eq("id", user.id);

  if (error) throw new Error(error.message);
}
