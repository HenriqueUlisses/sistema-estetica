import Link from "next/link";
import { LoginForm } from "./_components/login-form";

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">Acessar sistema</h1>
        <p className="text-sm text-muted-foreground">
          Entre com seu e-mail e senha para continuar.
        </p>
      </header>

      <LoginForm />

      <p className="text-center text-sm text-muted-foreground">
        <Link href="/recuperar-senha" className="hover:text-foreground hover:underline">
          Esqueci minha senha
        </Link>
      </p>
    </div>
  );
}
