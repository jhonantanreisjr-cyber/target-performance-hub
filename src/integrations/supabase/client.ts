import { createClient } from "@supabase/supabase-js";

/**
 * Client Supabase do navegador.
 * Usa somente a chave pública (publishable/anon) — todas as permissões
 * são aplicadas pelo RLS já existente no banco. Nenhuma secret key entra aqui.
 */
const supabaseUrl = import.meta.env["VITE_SUPABASE_URL"] as string;
const supabaseKey = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string;

export const supabase = createClient(supabaseUrl, supabaseKey);
