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
import { useProfile } from "@/shared/hooks/use-profile";
import { logActivity } from "@/shared/lib/activity/log-activity";
import { getCurrentOrganizationId } from "@/shared/lib/organization/current-client";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

// A planilha leva dados pessoais e de saúde (nome, CPF/CNS, resultado), então
// só administradores exportam e toda exportação fica no log de atividade.
const ROLES_QUE_EXPORTAM = ["admin", "developer"];

export function ExportarButton() {
  const [isLoading, setIsLoading] = useState(false);
  const { user, profile } = useProfile();

  if (!user || !profile || !ROLES_QUE_EXPORTAM.includes(profile.role)) {
    return null;
  }

  async function handleExportar(tipo: "pacientes" | "laudos") {
    if (!user) return;
    setIsLoading(true);
    try {
      const total =
        tipo === "pacientes"
          ? await exportar(getTodosPacientes, exportarPacientes)
          : await exportar(getTodosLaudos, exportarLaudos);

      await logActivity({
        user_id: user.id,
        action: tipo === "pacientes" ? "pacientes_exportados" : "laudos_exportados",
        entity_type: tipo,
        description: `Exportou ${total} ${tipo} para planilha`,
        organization_id: await getCurrentOrganizationId(),
      });
    } catch (error) {
      toast.error("Erro ao exportar", {
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          disabled={isLoading}
          className="gap-2 bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          Exportar
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="bg-white border-slate-200 text-slate-700"
      >
        <DropdownMenuItem
          onClick={() => handleExportar("pacientes")}
          className="gap-2 cursor-pointer hover:bg-slate-100 focus:bg-slate-100"
        >
          <Download className="w-4 h-4 text-slate-500" />
          Exportar pacientes
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleExportar("laudos")}
          className="gap-2 cursor-pointer hover:bg-slate-100 focus:bg-slate-100"
        >
          <Download className="w-4 h-4 text-slate-500" />
          Exportar laudos
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

async function exportar<Row>(
  buscar: () => Promise<Row[]>,
  gerarPlanilha: (rows: Row[]) => Promise<void>,
) {
  const rows = await buscar();
  await gerarPlanilha(rows);
  return rows.length;
}
