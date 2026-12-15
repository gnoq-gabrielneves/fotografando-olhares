/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { ReactNode } from "react";

/** Moldura das telas públicas de autenticação (logo, card e rodapé). */
export function AuthCardLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 rounded-full border border-cyan-200/50" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-100 h-100 rounded-full border border-cyan-300/40" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-50 h-50 rounded-full border border-cyan-400/30" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="text-center">
          <img
            src="/fotografandoolhares.png"
            alt="Fotografando Olhares"
            className="mx-auto max-w-xs"
          />
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-xl shadow-slate-200/60">
          {children}
        </div>

        <p className="text-center text-slate-500 text-xs mt-6">
          Desenvolvido por Gabriel Neves ·{" "}
          <Link
            href="/privacidade"
            className="underline underline-offset-2 hover:text-slate-700"
          >
            Política de privacidade
          </Link>
        </p>
      </div>
    </main>
  );
}
