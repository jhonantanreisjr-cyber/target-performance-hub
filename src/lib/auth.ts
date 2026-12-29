import { supabase } from "@/integrations/supabase/client";
import { fetchSessionUser, type SessionUser } from "@/lib/use-session";

export type AuthResult =
  | { ok: true; user: SessionUser }
  | { ok: false; message: string };

function traduzirErro(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "E-mail ou senha incorretos.";
  if (m.includes("email not confirmed")) return "E-mail ainda não confirmado. Verifique sua caixa de entrada.";
  if (m.includes("user already registered")) return "Este e-mail já está cadastrado.";
  if (m.includes("password")) return "Senha inválida. Use ao menos 6 caracteres.";
  return message;
}

/** Login real: valida credenciais e exige perfil ativo em public.perfis. */
export async function signIn(email: string, password: string): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, message: traduzirErro(error.message) };
  if (!data.user) return { ok: false, message: "Não foi possível autenticar." };

  const user = await fetchSessionUser(data.user.id, data.user.email ?? email);
  if (!user) {
    await supabase.auth.signOut();
    return {
      ok: false,
      message: "Usuário sem perfil ativo no sistema. Procure o administrador.",
    };
  }
  return { ok: true, user };
}

/** Cadastro real: cria o usuário no Auth e o perfil correspondente. */
export async function signUp(
  nome: string,
  email: string,
  password: string,
): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { nome } },
  });
  if (error) return { ok: false, message: traduzirErro(error.message) };
  if (!data.user) return { ok: false, message: "Não foi possível criar a conta." };

  // Sem sessão imediata => confirmação de e-mail habilitada no backend.
  if (!data.session) {
    return {
      ok: false,
      message: "Conta criada. Confirme seu e-mail para entrar.",
    };
  }

  // Garante o registro em public.perfis (se o banco já cria via trigger, ignora duplicidade).
  await supabase
    .from("perfis")
    .upsert({ id: data.user.id, nome, email }, { onConflict: "id", ignoreDuplicates: true });

  const user = await fetchSessionUser(data.user.id, email);
  if (!user) {
    await supabase.auth.signOut();
    return {
      ok: false,
      message: "Conta criada. Aguarde a ativação do seu perfil pelo administrador.",
    };
  }
  return { ok: true, user };
}
