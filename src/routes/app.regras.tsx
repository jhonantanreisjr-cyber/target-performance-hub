import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/target/ui-blocks";
import { FAIXAS_PREMIO, formatPercent } from "@/lib/target-format";

export const Route = createFileRoute("/app/regras")({
  head: () => ({
    meta: [
      { title: "Regras de Premiação — TARGET Performance Hub" },
      {
        name: "description",
        content:
          "Faixas de atingimento, percentuais correspondentes, condições e exemplos das regras de premiação.",
      },
      { property: "og:title", content: "Regras de Premiação — TARGET" },
      {
        property: "og:description",
        content: "Faixas, percentuais e condições da premiação.",
      },
    ],
  }),
  component: RegrasPage,
});

const EXEMPLO = "Meta R$ 100.000 · Realizado R$ 110.000 · Atingimento 110%";

function RegrasPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Regras de Premiação"
        description="Faixas de atingimento, percentuais, condições e exemplos."
      />

      <Card className="hidden overflow-hidden shadow-card lg:block">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Faixa de atingimento</TableHead>
                <TableHead className="text-right">Percentual</TableHead>
                <TableHead>Condição</TableHead>
                <TableHead>Exemplo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {FAIXAS_PREMIO.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.faixa}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatPercent(r.percentual)}
                  </TableCell>
                  <TableCell>{r.condicao}</TableCell>
                  <TableCell className="text-muted-foreground">
                    Prêmio = Prêmio Base × {formatPercent(r.percentual)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <div className="grid gap-3 lg:hidden">
        {FAIXAS_PREMIO.map((r) => (
          <Card key={r.id} className="shadow-card">
            <CardContent className="space-y-2 p-4">
              <div className="flex items-center justify-between">
                <p className="font-semibold">{r.faixa}</p>
                <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-sm font-bold text-primary-dark">
                  {formatPercent(r.percentual)}
                </span>
              </div>
              <p className="text-sm">{r.condicao}</p>
              <p className="text-xs text-muted-foreground">
                Prêmio = Prêmio Base × {formatPercent(r.percentual)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-accent/40 shadow-card">
        <CardContent className="p-4">
          <p className="text-sm font-semibold">Exemplo de cálculo</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {EXEMPLO} → faixa "100% ou mais" → prêmio de 100% sobre o prêmio base.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
