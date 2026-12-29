import { createFileRoute } from "@tanstack/react-router";
import { Award, BarChart3, Percent, Target, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FiltersBar } from "@/components/target/filters";
import { EmptyState, PageHeader, StatCard } from "@/components/target/ui-blocks";
import { premioDaLinha, useTargetData } from "@/lib/target-data";
import { formatCurrency, formatPercent } from "@/lib/target-format";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [
      { title: "Dashboard — TARGET Performance Hub" },
      {
        name: "description",
        content:
          "Painel de performance com meta total, realizado, atingimento e prêmio estimado por linha e período.",
      },
      { property: "og:title", content: "Dashboard — TARGET Performance Hub" },
      {
        property: "og:description",
        content: "Indicadores de meta, realizado, atingimento e premiação.",
      },
    ],
  }),
  component: Dashboard,
});

function ChartCard({
  title,
  children,
  hasData,
}: {
  title: string;
  children: React.ReactNode;
  hasData: boolean;
}) {
  return (
    <Card className="shadow-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-64 pt-2">
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            {children as React.ReactElement}
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
            Sem dados para exibir
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Dashboard() {
  const { dados, loading, error } = useTargetData();
  const hasData = dados.length > 0;

  const metaTotal = dados.reduce((s, d) => s + d.meta, 0);
  const realizadoTotal = dados.reduce((s, d) => s + d.realizado, 0);
  const premioTotal = dados.reduce((s, d) => s + premioDaLinha(d).estimado, 0);
  const atingimento = metaTotal > 0 ? (realizadoTotal / metaTotal) * 100 : null;

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Visão geral de metas, realizado e premiação."
      />

      <FiltersBar />

      {error && (
        <EmptyState
          icon={<BarChart3 className="size-6" />}
          title="Não foi possível carregar os dados"
          description={`Erro ao consultar a base de dados: ${error}`}
        />
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Meta Total"
          value={hasData ? formatCurrency(metaTotal) : "—"}
          icon={<Target className="size-5" />}
        />
        <StatCard
          label="Realizado Total"
          value={hasData ? formatCurrency(realizadoTotal) : "—"}
          icon={<TrendingUp className="size-5" />}
        />
        <StatCard
          label="Atingimento"
          value={hasData ? formatPercent(atingimento) : "—"}
          icon={<Percent className="size-5" />}
        />
        <StatCard
          label="Prêmio Estimado"
          value={hasData ? formatCurrency(premioTotal) : "—"}
          highlight
          icon={<Award className="size-5" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartCard title="Meta x Realizado por linha" hasData={hasData}>
          <BarChart data={dados}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="linha" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis tickLine={false} axisLine={false} fontSize={12} />
            <Tooltip />
            <Bar dataKey="meta" fill="var(--color-chart-3)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="realizado" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartCard>

        <ChartCard title="Percentual de atingimento por linha" hasData={hasData}>
          <BarChart data={dados}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="linha" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis tickLine={false} axisLine={false} fontSize={12} />
            <Tooltip />
            <Bar dataKey="atingimento" fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartCard>

        <ChartCard title="Performance geral por consultor" hasData={hasData}>
          <BarChart data={dados} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis type="category" dataKey="consultor" width={90} fontSize={12} />
            <Tooltip />
            <Bar dataKey="atingimento" fill="var(--color-chart-4)" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ChartCard>

        <ChartCard title="Evolução por período" hasData={hasData}>
          <LineChart data={dados}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="periodo" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis tickLine={false} axisLine={false} fontSize={12} />
            <Tooltip />
            <Line type="monotone" dataKey="realizado" stroke="var(--color-chart-1)" strokeWidth={2} />
            <Line type="monotone" dataKey="meta" stroke="var(--color-chart-2)" strokeWidth={2} />
          </LineChart>
        </ChartCard>
      </div>

      {!hasData && !error && (
        <EmptyState
          icon={<BarChart3 className="size-6" />}
          title="Nenhum dado encontrado"
          description="Não há registros na visão de metas para os filtros selecionados."
        />
      )}
    </div>
  );
}
