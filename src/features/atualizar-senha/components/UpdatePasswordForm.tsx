"use client";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { createClient } from "@/shared/lib/supabase/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const MIN_PASSWORD_LENGTH = 6;

const updatePasswordSchema = z
  .object({
    password: z
      .string()
      .min(MIN_PASSWORD_LENGTH, `Senha deve ter ao menos ${MIN_PASSWORD_LENGTH} caracteres`),
    confirm: z.string(),
  })
  .refine((values) => values.password === values.confirm, {
    message: "As senhas não coincidem",
    path: ["confirm"],
  });

type UpdatePasswordSchema = z.infer<typeof updatePasswordSchema>;

type RecoveryState = "checking" | "ready" | "invalid";

const inputClass =
  "pl-10 bg-white border-slate-200 text-slate-900 placeholder:text-slate-500 focus-visible:ring-cyan-500 focus-visible:border-cyan-500 h-11";

/**
 * O link do e-mail de recuperação abre esta página com um código na URL. O
 * cliente do Supabase troca esse código por uma sessão automaticamente; aqui
 * só esperamos a sessão existir antes de liberar o formulário.
 */
function useRecoverySession() {
  const [state, setState] = useState<RecoveryState>("checking");

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (session && (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN")) {
        setState("ready");
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (active) setState(session ? "ready" : "invalid");
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return state;
}

function BackToLogin() {
  return (
    <a
      href="/login"
      className="flex items-center justify-center gap-1 text-xs text-slate-500 hover:text-slate-600 transition-colors"
    >
      <ArrowLeft className="w-3 h-3" />
      Voltar para o login
    </a>
  );
}

export function UpdatePasswordForm() {
  const router = useRouter();
  const recovery = useRecoverySession();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdatePasswordSchema>({
    resolver: zodResolver(updatePasswordSchema),
    defaultValues: { password: "", confirm: "" },
  });

  async function onSubmit(values: UpdatePasswordSchema) {
    setServerError(null);
    const { error } = await createClient().auth.updateUser({
      password: values.password,
    });

    if (error) {
      setServerError("Não foi possível salvar a nova senha. Tente novamente.");
      return;
    }

    router.replace("/home");
  }

  if (recovery === "checking") {
    return (
      <div className="flex items-center justify-center py-6 text-sm text-slate-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Validando link...
      </div>
    );
  }

  if (recovery === "invalid") {
    return (
      <div className="space-y-4 text-center">
        <h2 className="text-lg font-medium text-slate-800">Link inválido ou expirado</h2>
        <p className="text-sm text-slate-500">
          Peça um novo link de recuperação e abra-o no mesmo navegador em que
          você fez o pedido.
        </p>
        <a
          href="/esqueci-senha"
          className="inline-block text-sm font-medium text-cyan-700 hover:text-cyan-800"
        >
          Pedir novo link
        </a>
        <BackToLogin />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-1 mb-2">
        <h2 className="text-lg font-medium text-slate-800">Nova senha</h2>
        <p className="text-slate-500 text-sm">Escolha a nova senha da sua conta.</p>
      </div>

      <div className="space-y-2">
        <label htmlFor="nova-senha-nova-senha" className="text-slate-600 text-sm font-medium">Nova senha</label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            id="nova-senha-nova-senha"
            {...register("password")}
            type="password"
            autoComplete="new-password"
            placeholder={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres`}
            disabled={isSubmitting}
            className={inputClass}
          />
        </div>
        {errors.password && (
          <p className="text-red-600 text-xs">{errors.password.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="nova-senha-confirmar-nova-senha" className="text-slate-600 text-sm font-medium">Confirmar nova senha</label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            id="nova-senha-confirmar-nova-senha"
            {...register("confirm")}
            type="password"
            autoComplete="new-password"
            placeholder="Repita a senha"
            disabled={isSubmitting}
            className={inputClass}
          />
        </div>
        {errors.confirm && (
          <p className="text-red-600 text-xs">{errors.confirm.message}</p>
        )}
      </div>

      {serverError && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <p className="text-red-600 text-sm">{serverError}</p>
        </div>
      )}

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-11 bg-cyan-700 hover:bg-cyan-800 text-white font-medium transition-colors"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Salvando...
          </>
        ) : (
          "Salvar nova senha"
        )}
      </Button>

      <BackToLogin />
    </form>
  );
}
