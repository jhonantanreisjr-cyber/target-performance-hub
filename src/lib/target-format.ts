export function formatCurrency(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 }).format(value);
}

export function formatPercent(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(value)}%`;
}

export type PerformanceTier = "atingida" | "proxima" | "abaixo" | "indefinida";

/** Classificação visual apenas (não é regra de premiação). */
export function performanceTier(atingimento: number | null | undefined): PerformanceTier {
  if (atingimento === null || atingimento === undefined || Number.isNaN(atingimento))
    return "indefinida";
  if (atingimento >= 100) return "atingida";
  if (atingimento >= 80) return "proxima";
  return "abaixo";
}

export const tierLabel: Record<PerformanceTier, string> = {
  atingida: "Meta atingida",
  proxima: "Próximo da meta",
  abaixo: "Abaixo da meta",
  indefinida: "Sem dados",
};

export const tierClass: Record<PerformanceTier, string> = {
  atingida: "bg-primary-soft text-primary-dark border-primary/30",
  proxima: "bg-accent-soft text-accent-foreground border-accent/40",
  abaixo: "bg-destructive/10 text-destructive border-destructive/25",
  indefinida: "bg-muted text-muted-foreground border-border",
};

/**
 * Faixas oficiais de premiação (regra de negócio vigente):
 * percentual aplicado sobre o prêmio base conforme o atingimento.
 */
export const FAIXAS_PREMIO = [
  {
    id: "f80",
    faixa: "80% a 84%",
    min: 80,
    max: 85,
    percentual: 10,
    condicao: "Atingimento de 80% a 84% da meta",
  },
  {
    id: "f85",
    faixa: "85% a 89%",
    min: 85,
    max: 90,
    percentual: 20,
    condicao: "Atingimento de 85% a 89% da meta",
  },
  {
    id: "f90",
    faixa: "90% a 94%",
    min: 90,
    max: 95,
    percentual: 30,
    condicao: "Atingimento de 90% a 94% da meta",
  },
  {
    id: "f95",
    faixa: "95% a 99%",
    min: 95,
    max: 100,
    percentual: 50,
    condicao: "Atingimento de 95% a 99% da meta",
  },
  {
    id: "f100",
    faixa: "100% ou mais",
    min: 100,
    max: null,
    percentual: 100,
    condicao: "Atingimento igual ou superior a 100% da meta",
  },
] as const;

/** Percentual de prêmio (sobre o prêmio base) para um atingimento, pelas faixas oficiais. */
export function percentualPremioPorFaixa(atingimento: number | null | undefined): number {
  if (atingimento === null || atingimento === undefined || Number.isNaN(atingimento)) return 0;
  for (const f of FAIXAS_PREMIO) {
    if (atingimento >= f.min && (f.max === null || atingimento < f.max)) return f.percentual;
  }
  return 0;
}
