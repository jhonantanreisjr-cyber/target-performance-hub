/**
 * Contratos de dados do TARGET PERFORMANCE HUB.
 *
 * Nenhum dado é inventado aqui: as listas nascem vazias e serão preenchidas
 * na etapa "CONEXÃO DO FRONTEND AO SUPABASE" (view public.visao_metas e
 * tabelas de anos, períodos, consultores, linhas, metas e lançamentos).
 */

export type Ano = {
  id: string;
  ano: number;
};

export type Periodo = {
  id: string;
  nome: string;
  ano: number;
};

export type Consultor = {
  id: string;
  nome: string;
  email?: string;
};

export type Linha = {
  id: string;
  nome: string;
};

/** Uma linha da view consolidada public.visao_metas. */
export type VisaoMeta = {
  id: string;
  /** id da meta em public.metas (para edição e lançamentos). */
  metaId: string | null;
  consultorId: string | null;
  linhaId: string | null;
  ano: number | null;
  periodo: string;
  consultor: string;
  linha: string;
  meta: number;
  realizado: number;
  atingimento: number | null;
  premio_base: number;
  /** Quando ausente na view, é calculado pelas faixas oficiais. */
  percentual_premio: number | null;
  premio_estimado: number | null;
};

export type Lancamento = {
  id: string;
  ano: number;
  periodo: string;
  consultor: string;
  linha: string;
  valor: number;
  data: string;
};

export type RegraPremiacao = {
  id: string;
  faixa: string;
  percentual: number;
  condicao: string;
  exemplo: string;
};
