import { ResetForm } from "@/features/esqueci-senha/components/reset-form";
import { AuthCardLayout } from "@/shared/components/AuthCard/AuthCardLayout";

export default function EsqueciSenhaPage() {
  return (
    <AuthCardLayout>
      <ResetForm />
    </AuthCardLayout>
  );
}
