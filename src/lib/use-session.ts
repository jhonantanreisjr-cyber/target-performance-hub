import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Sessão real via Supabase Auth.
 * O usuário exibido vem de auth.users + public.perfis (campo `perfil`),
 * considerando apenas perfis com ativo = true.
 */
export type SessionUser = {
  id: string;
  nome: string;
  email: string;
  perfil: string | null;
};

type PerfilRow = {
  id: string;
  nome?: string | null;
  email?: string | null;
  perfil?: string | null;
  ativo?: boolean | null;
};

export async function fetchSessionUser(
  userId: string,
  email: string,
): Promise<SessionUser | null> {
  const { data, error } = await supabase
    .from("perfis")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) return null;
  const perfil = data as PerfilRow;
  if (perfil.ativo !== true) return null;

  return {
    id: userId,
    nome: perfil.nome ?? email,
    email: perfil.email ?? email,
    perfil: perfil.perfil ?? null,
  };
}

export function useSession() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function resolve(userId: string, email: string) {
      const u = await fetchSessionUser(userId, email);
      if (active) {
        setUser(u);
        setLoading(false);
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      const s = data.session;
      if (!active) return;
      if (s?.user) void resolve(s.user.id, s.user.email ?? "");
      else setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      // Evita deadlocks do supabase-js aguardando dentro do callback.
      setTimeout(() => {
        if (!active) return;
        if (session?.user) void resolve(session.user.id, session.user.email ?? "");
        else {
          setUser(null);
          setLoading(false);
        }
      }, 0);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return { user, loading };
}

export async function signOut() {
  await supabase.auth.signOut();
}

export function initials(nome: string) {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}
