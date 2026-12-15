import { FilaLaudos } from "@/features/fila/components/FilaLaudos";
import { ModuleGate } from "@/shared/components/ModuleGate/ModuleGate";
import { RoleGate } from "@/shared/components/RoleGate/RoleGate";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fila de laudos | Fotografando Olhares",
  description: "Pacientes esperando laudo, com prazo e reserva por laudador.",
};

export default function FilaPage() {
  return (
    <ModuleGate moduleId="oftalmo">
      <RoleGate allowedRoles={["laudador", "admin", "developer"]}>
        <FilaLaudos />
      </RoleGate>
    </ModuleGate>
  );
}
