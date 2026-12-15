import { LoginForm } from "@/features/login/components/LoginForm";
import { AuthCardLayout } from "@/shared/components/AuthCard/AuthCardLayout";

export default function LoginPage() {
  return (
    <AuthCardLayout>
      <LoginForm />
    </AuthCardLayout>
  );
}
