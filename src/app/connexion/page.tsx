import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata = { title: "Connexion" };

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg-subtle px-4">
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
