import type { Metadata } from "next";
import { UpdatePasswordForm } from "@/features/atualizar-senha/components/UpdatePasswordForm";
import { AuthCardLayout } from "@/shared/components/AuthCard/AuthCardLayout";

export const metadata: Metadata = {
  title: "Nova senha | Fotografando Olhares",
};

export default function AtualizarSenhaPage() {
  return (
    <AuthCardLayout>
      <UpdatePasswordForm />
    </AuthCardLayout>
  );
}
