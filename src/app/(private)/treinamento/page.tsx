import type { Metadata } from "next";
import { PageHeader } from "@/shared/components/PageHeader/PageHeader";
import { TrainingKnowledgeBase } from "@/features/treinamento/components/TrainingKnowledgeBase";
import { BookOpen } from "lucide-react";

export const metadata: Metadata = {
  title: "Treinamento | Fotografando Olhares",
  description: "Documentação operacional do sistema Fotografando Olhares.",
};

export default function TreinamentoPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={BookOpen}
        title="Treinamento"
        description="Como usar o sistema, regras do laudo e de onde vêm os números"
      />

      <TrainingKnowledgeBase />
    </div>
  );
}
