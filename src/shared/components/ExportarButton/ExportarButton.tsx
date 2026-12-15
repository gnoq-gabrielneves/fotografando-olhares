"use client";

import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { getTodosLaudos } from "@/features/laudos/services/getLaudos";
import { getTodosPacientes } from "@/features/pacientes/services/pacientes.services";
import {
  exportarLaudos,
  exportarPacientes,
} from "@/shared/lib/excel-export/excel-export";
import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type TipoExportacao = "pacientes" | "laudos";

const rotulos: Record<TipoExportacao, string> = {
  pacientes: "Exportar pacientes",
  laudos: "Exportar laudos",
};

const triggerClass =
  "gap-2 bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900";

type Props = {
  /** O que esta tela oferece para exportar. Com um tipo só, vira um botão direto. */
  tipos?: TipoExportacao[];
};

export function ExportarButton({ tipos = ["pacientes", "laudos"] }: Props) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleExportar(tipo: TipoExportacao) {
    setIsLoading(true);
    try {
      if (tipo === "pacientes") {
        await exportarPacientes(await getTodosPacientes());
      } else {
        await exportarLaudos(await getTodosLaudos());
      }
      toast.success(
        tipo === "pacientes"
          ? "Planilha de pacientes gerada."
          : "Planilha de laudos gerada.",
      );
    } catch (error) {
      toast.error("Não foi possível exportar", {
        description:
          error instanceof Error ? error.message : "Tente novamente.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  const icone = isLoading ? (
    <Loader2 className="w-4 h-4 animate-spin" />
  ) : (
    <Download className="w-4 h-4" />
  );

  if (tipos.length === 1) {
    const [tipo] = tipos;
    return (
      <Button
        variant="outline"
        disabled={isLoading}
        onClick={() => handleExportar(tipo)}
        className={triggerClass}
      >
        {icone}
        Exportar
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={isLoading} className={triggerClass}>
          {icone}
          Exportar
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="bg-white border-slate-200 text-slate-700"
      >
        {tipos.map((tipo) => (
          <DropdownMenuItem
            key={tipo}
            onClick={() => handleExportar(tipo)}
            className="gap-2 cursor-pointer hover:bg-slate-100 focus:bg-slate-100"
          >
            <Download className="w-4 h-4 text-slate-400" />
            {rotulos[tipo]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
