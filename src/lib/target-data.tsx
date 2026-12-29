import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "@/integrations/supabase/client";
import type { VisaoMeta } from "@/lib/target-types";
import { percentualPremioPorFaixa } from "@/lib/target-format";

export type Filtros = {
  ano?: string;
  periodo?: string;
  consultor?: string;
  linha?: string;
};

type FilterOptions = {
  anos: string[];
  periodos: string[];
  consultores: string[];
  linhas: string[];
};

type TargetDataContextValue = {
  /** Linhas da view já filtradas pelos filtros ativos. */
  dados: VisaoMeta[];
  /** Todas as linhas carregadas (sem filtro). */
  todas: VisaoMeta[];
  loading: boolean;
  error: string | null;
  filtros: Filtros;
  setFiltro: (campo: keyof Filtros, valor?: string) => void;
  options: FilterOptions;
  refetch: () => Promise<void>;
};

const TargetDataContext = createContext<TargetDataContextValue | null>(null);

function num(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
}

function str(v: unknown): string {
  return v === null || v === undefined ? "" : String(v);
}

/** Mapeia uma linha crua da view para o contrato do frontend, sem inventar valores. */
function mapVisao(r: Record<string, unknown>, index: number): VisaoMeta {
  const meta = num(r["meta"]) ?? 0;
  const realizado = num(r["realizado"]) ?? 0;
  const atingimento =
    num(r["atingimento"]) ?? (meta > 0 ? (realizado / meta) * 100 : null);
  return {
    id: str(r["id"] ?? r["meta_id"]) || `row-${index}`,
    metaId: r["meta_id"] != null ? str(r["meta_id"]) : r["id"] != null ? str(r["id"]) : null,
    consultorId: r["consultor_id"] != null ? str(r["consultor_id"]) : null,
    linhaId: r["linha_id"] != null ? str(r["linha_id"]) : null,
    ano: num(r["ano"]),
    periodo: str(r["periodo"] ?? r["periodo_nome"]),
    consultor: str(r["consultor"] ?? r["consultor_nome"]),
    linha: str(r["linha"] ?? r["linha_nome"]),
    meta,
    realizado,
    atingimento,
    premio_base: num(r["premio_base"]) ?? 0,
    percentual_premio: num(r["percentual_premio"]),
    premio_estimado: num(r["premio_estimado"]),
  };
}

function distinct(values: (string | number | null)[]): string[] {
  const set = new Set<string>();
  for (const v of values) {
    if (v === null || v === undefined || v === "") continue;
    set.add(String(v));
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true }));
}

export function TargetDataProvider({ children }: { children: ReactNode }) {
  const [todas, setTodas] = useState<VisaoMeta[]>([]);
  const [linhasDb, setLinhasDb] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtros, setFiltros] = useState<Filtros>({});

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [visao, linhas] = await Promise.all([
      supabase.from("visao_metas").select("*"),
      supabase.from("linhas").select("*"),
    ]);

    if (visao.error) {
      setError(visao.error.message);
      setTodas([]);
    } else {
      setTodas((visao.data ?? []).map((r, i) => mapVisao(r as Record<string, unknown>, i)));
    }

    if (!linhas.error && linhas.data) {
      setLinhasDb(
        (linhas.data as Record<string, unknown>[])
        .map((l) => str(l["nome"] ?? l["linha"]))
          .filter(Boolean),
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  const setFiltro = useCallback((campo: keyof Filtros, valor?: string) => {
    setFiltros((f) => {
      const next = { ...f };
      if (!valor || valor === "todos") delete next[campo];
      else next[campo] = valor;
      return next;
    });
  }, []);

  const options = useMemo<FilterOptions>(
    () => ({
      anos: distinct(todas.map((d) => d.ano)),
      periodos: distinct(todas.map((d) => d.periodo)),
      consultores: distinct(todas.map((d) => d.consultor)),
      linhas: linhasDb.length > 0 ? linhasDb : distinct(todas.map((d) => d.linha)),
    }),
    [todas, linhasDb],
  );

  const dados = useMemo(
    () =>
      todas.filter(
        (d) =>
          (!filtros.ano || String(d.ano) === filtros.ano) &&
          (!filtros.periodo || d.periodo === filtros.periodo) &&
          (!filtros.consultor || d.consultor === filtros.consultor) &&
          (!filtros.linha || d.linha === filtros.linha),
      ),
    [todas, filtros],
  );

  const value = useMemo(
    () => ({ dados, todas, loading, error, filtros, setFiltro, options, refetch }),
    [dados, todas, loading, error, filtros, setFiltro, options, refetch],
  );

  return <TargetDataContext.Provider value={value}>{children}</TargetDataContext.Provider>;
}

export function useTargetData() {
  const ctx = useContext(TargetDataContext);
  if (!ctx) throw new Error("useTargetData deve ser usado dentro de TargetDataProvider");
  return ctx;
}

/** Prêmio de uma linha: usa o que veio da view; se ausente, aplica as faixas oficiais. */
export function premioDaLinha(d: VisaoMeta): {
  percentual: number;
  estimado: number;
} {
  const percentual = d.percentual_premio ?? percentualPremioPorFaixa(d.atingimento);
  const estimado = d.premio_estimado ?? (d.premio_base * percentual) / 100;
  return { percentual, estimado };
}

/** Atualiza apenas o valor da meta em public.metas (nunca o realizado) e recarrega a view. */
export async function atualizarMeta(
  metaId: string,
  valor: number,
): Promise<{ ok: boolean; message?: string | undefined }> {
  // A coluna de valor pode variar conforme o schema; tenta as usuais sem tocar em outras colunas.
  const candidatas = ["meta", "valor_meta", "valor"];
  let lastError: string | undefined;
  for (const col of candidatas) {
    const { error } = await supabase
      .from("metas")
      .update({ [col]: valor })
      .eq("id", metaId);
    if (!error) return { ok: true };
    lastError = error.message;
    // Se não for erro de coluna inexistente (ex.: permissão/RLS), não adianta tentar as demais.
    if (!/column/i.test(error.message)) break;
  }
  return { ok: false, message: lastError };
}

export type NovoLancamento = {
  meta_id: string;
  consultor_id: string;
  quantidade: number;
  data_lancamento: string;
  observacao?: string | undefined;
};

/** Insere lançamento em public.lancamentos. O realizado é recalculado pela view. */
export async function criarLancamento(
  input: NovoLancamento,
): Promise<{ ok: boolean; message?: string | undefined }> {
  const { error } = await supabase.from("lancamentos").insert({
    meta_id: input.meta_id,
    consultor_id: input.consultor_id,
    quantidade: input.quantidade,
    data_lancamento: input.data_lancamento,
    observacao: input.observacao || null,
  });
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}
