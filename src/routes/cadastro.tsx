import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandLockup } from "@/components/target/brand";
import { signUp } from "@/lib/auth";

export const Route = createFileRoute("/cadastro")({
  head: () => ({
    meta: [
      { title: "Criar conta — TARGET Performance Hub" },
      {
        name: "description",
        content:
          "Cadastre-se no TARGET Performance Hub para acompanhar metas, realizado e premiação da equipe comercial.",
      },
      { property: "og:title", content: "Criar conta — TARGET Performance Hub" },
      {
        property: "og:description",
        content: "Crie sua conta e acompanhe metas e performance comercial.",
      },
    ],
  }),
  component: CadastroPage,
});

type Erros = Partial<Record<"nome" | "email" | "senha" | "confirmar", string>>;

function CadastroPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nome: "", email: "", senha: "", confirmar: "" });
  const [erros, setErros] = useState<Erros>({});
  const [loading, setLoading] = useState(false);

  function set(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: Erros = {};
    if (form.nome.trim().length < 3) next.nome = "Informe seu nome completo.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Informe um e-mail válido.";
    if (form.senha.length < 6) next.senha = "A senha deve ter ao menos 6 caracteres.";
    if (form.confirmar !== form.senha) next.confirmar = "As senhas não conferem.";
    setErros(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    const result = await signUp(form.nome.trim(), form.email, form.senha);
    setLoading(false);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success("Conta criada com sucesso");
    navigate({ to: "/app" });
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-sm">
        <BrandLockup />
        <div className="mt-8">
          <h1 className="text-2xl font-bold tracking-tight">Criar conta</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Preencha os dados para acessar o TARGET.
          </p>
        </div>

        <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
          <div className="space-y-2">
            <Label htmlFor="nome">Nome</Label>
            <Input
              id="nome"
              className="h-12"
              placeholder="Seu nome completo"
              value={form.nome}
              onChange={(e) => set("nome", e.target.value)}
            />
            {erros.nome && <p className="text-xs text-destructive">{erros.nome}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              className="h-12"
              placeholder="voce@empresa.com.br"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
            />
            {erros.email && <p className="text-xs text-destructive">{erros.email}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="senha">Senha</Label>
            <Input
              id="senha"
              type="password"
              className="h-12"
              placeholder="••••••••"
              value={form.senha}
              onChange={(e) => set("senha", e.target.value)}
            />
            {erros.senha && <p className="text-xs text-destructive">{erros.senha}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmar">Confirmar senha</Label>
            <Input
              id="confirmar"
              type="password"
              className="h-12"
              placeholder="••••••••"
              value={form.confirmar}
              onChange={(e) => set("confirmar", e.target.value)}
            />
            {erros.confirmar && <p className="text-xs text-destructive">{erros.confirmar}</p>}
          </div>

          <Button type="submit" className="h-12 w-full text-base" disabled={loading}>
            {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
            Criar conta
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Já tenho uma conta —{" "}
          <Link to="/" className="font-semibold text-primary hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </main>
  );
}
