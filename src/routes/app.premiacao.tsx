import { createFileRoute } from "@tanstack/react-router";
import { Award, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FiltersBar } from "@/components/target/filters";
import { EmptyState, GoalProgress, PageHeader, TierBadge } from "@/components/target/ui-blocks";
import { premioDaLinha, useTargetData } from "@/lib/target-data";
import { formatCurrency, formatPercent } from "@/lib/target-format";

export const Route = createFileRoute("/app/premiacao")({
  head: () => ({
    meta: [
      { title: "Premiação — TARGET Performance Hub" },
      {
        name: "description",
        content:
          "Premiação individual por linha de produto com prêmio base, percentual de prêmio e prêmio estimado total.",
      },
      { property: "og:title", content: "Premiação — TARGET Performance Hub" },
      {
        property: "og:description",
        content: "Prêmio por linha e total de premiação do período.",
      },
    ],
  }),
  component: PremiacaoPage,
});

function PremiacaoPage() {
  const { dados, loading, error } = useTargetData();
  const total = dados.reduce((s, d) => s + premioDaLinha(d).estimado, 0);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Premiação" description="Premiação individual por linha de produto." />
      <FiltersBar showLinha />

      {error ? (
        <EmptyState
          icon={<Award className="size-6" />}
          title="Não foi possível carregar a premiação"
          description={`Erro ao consultar a base de dados: ${error}`}
        />
      ) : dados.length === 0 ? (
        <EmptyState
          icon={<Award className="size-6" />}
          title="Nenhuma premiação calculada"
          description="Não há metas na base de dados para os filtros selecionados."
        />
      ) : (
        <>
          <Card className="hidden overflow-hidden shadow-card lg:block">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Linha</TableHead>
                    <TableHead className="text-right">Meta</TableHead>
                    <TableHead className="text-right">Realizado</TableHead>
                    <TableHead className="text-right">Atingimento</TableHead>
                    <TableHead className="text-right">Prêmio Base</TableHead>
                    <TableHead className="text-right">% Prêmio</TableHead>
                    <TableHead className="text-right">Prêmio Estimado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dados.map((d) => {
                    const premio = premioDaLinha(d);
                    return (
                      <TableRow key={d.id}>
                        <TableCell className="font-medium">{d.linha || "—"}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCurrency(d.meta)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCurrency(d.realizado)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatPercent(d.atingimento)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCurrency(d.premio_base)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatPercent(premio.percentual)}
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {formatCurrency(premio.estimado)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
                <TableFooter>
                  <TableRow>
                    <TableCell colSpan={6} className="font-semibold uppercase">
                      Total de premiação
                    </TableCell>
                    <TableCell className="text-right text-base font-bold tabular-nums">
                      {formatCurrency(total)}
                    </TableCell>
                  </TableRow>
                </TableFooter>
              </Table>
            </div>
          </Card>

          <div className="space-y-3 lg:hidden">
            {dados.map((d) => {
              const premio = premioDaLinha(d);
              return (
                <Card key={d.id} className="shadow-card">
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold">{d.linha || "—"}</p>
                      <TierBadge atingimento={d.atingimento} />
                    </div>
                    <GoalProgress atingimento={d.atingimento} />
                    <dl className="grid grid-cols-2 gap-2 text-sm">
                      <Item label="Meta" value={formatCurrency(d.meta)} />
                      <Item label="Realizado" value={formatCurrency(d.realizado)} />
                      <Item label="Prêmio Base" value={formatCurrency(d.premio_base)} />
                      <Item label="% Prêmio" value={formatPercent(premio.percentual)} />
                    </dl>
                    <div className="rounded-lg bg-primary-soft p-3">
                      <p className="text-xs font-semibold uppercase text-primary-dark">
                        Prêmio Estimado
                      </p>
                      <p className="text-lg font-bold tabular-nums text-primary-dark">
                        {formatCurrency(premio.estimado)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card className="border-accent/50 bg-accent-soft/60 shadow-card lg:hidden">
            <CardContent className="flex items-center justify-between p-4">
              <p className="text-sm font-semibold uppercase">Total de premiação</p>
              <p className="text-xl font-bold tabular-nums">{formatCurrency(total)}</p>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
