import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { BarChart3, Loader2, ShieldCheck, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandLockup } from "@/components/target/brand";
import { signIn } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Entrar — TARGET Performance Hub" },
      {
        name: "description",
        content:
          "Acesse o TARGET Performance Hub e acompanhe metas comerciais, realizado, atingimento e premiação por linha de produto.",
      },
      { property: "og:title", content: "Entrar — TARGET Performance Hub" },
      {
        property: "og:description",
        content: "Gestão de Metas e Performance para equipes comerciais.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erros, setErros] = useState<{ email?: string; senha?: string }>({});
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: typeof erros = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Informe um e-mail válido.";
    if (senha.length < 6) next.senha = "A senha deve ter ao menos 6 caracteres.";
    setErros(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    const result = await signIn(email, senha);
    setLoading(false);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success(`Bem-vindo, ${result.user.nome}`);
    navigate({ to: "/app" });
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between bg-brand-gradient p-12 text-primary-foreground lg:flex">
        <BrandLockup onDark />
        <div className="max-w-md">
          <h2 className="text-4xl font-bold leading-tight">
            Metas claras.
            <br />
            Performance visível.
          </h2>
          <p className="mt-4 text-primary-foreground/80">
            Acompanhe metas, realizado, atingimento e premiação por linha de produto em um único
            painel.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-primary-foreground/90">
            <li className="flex items-center gap-3">
              <TrendingUp className="size-4" /> Atingimento calculado automaticamente
            </li>
            <li className="flex items-center gap-3">
              <BarChart3 className="size-4" /> Dashboard e gráficos por período
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheck className="size-4" /> Acesso por perfil de usuário
            </li>
          </ul>
        </div>
        <p className="text-xs text-primary-foreground/60">TARGET Performance Hub</p>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="lg:hidden">
            <BrandLockup />
          </div>
          <div className="mt-8 lg:mt-0">
            <h1 className="text-2xl font-bold tracking-tight">Entrar</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Gestão de Metas e Performance
            </p>
          </div>

          <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="voce@empresa.com.br"
                className="h-12"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {erros.email && <p className="text-xs text-destructive">{erros.email}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="senha">Senha</Label>
              <Input
                id="senha"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="h-12"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
              {erros.senha && <p className="text-xs text-destructive">{erros.senha}</p>}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                className="text-sm font-medium text-primary hover:underline"
                onClick={() =>
                  toast.info("Para redefinir sua senha, procure o administrador do sistema.")
                }
              >
                Esqueci minha senha
              </button>
            </div>

            <Button type="submit" className="h-12 w-full text-base" disabled={loading}>
              {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
              Entrar
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Ainda não tem acesso?{" "}
            <Link to="/cadastro" className="font-semibold text-primary hover:underline">
              Cadastre-se
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
