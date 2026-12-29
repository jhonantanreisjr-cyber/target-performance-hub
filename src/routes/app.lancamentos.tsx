import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ClipboardList, Info, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { FiltersBar } from "@/components/target/filters";
import { EmptyState, GoalProgress, PageHeader, TierBadge } from "@/components/target/ui-blocks";
import { criarLancamento, useTargetData } from "@/lib/target-data";
import { useSession } from "@/lib/use-session";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/target-format";

export const Route = createFileRoute("/app/lancamentos")({
  head: () => ({
    meta: [
      { title: "Lançamento e acompanhamento — TARGET Performance Hub" },
      {
        name: "description",
        content:
          "Acompanhe o realizado em relação à meta por linha e período, com atingimento, diferença e barra de progresso.",
      },
      { property: "og:title", content: "Lançamento e acompanhamento — TARGET" },
      {
        property: "og:description",
        content: "Realizado x meta com atingimento e diferença por linha.",
      },
    ],
  }),
  component: LancamentosPage,
});

function NovoLancamentoCard() {
  const { dados, refetch } = useTargetData();
  const { user } = useSession();
  const [metaId, setMetaId] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [data, setData] = useState(() => new Date().toISOString().slice(0, 10));
  const [observacao, setObservacao] = useState("");
  const [salvando, setSalvando] = useState(false);

  const metasElegiveis = dados.filter((d) => d.metaId);
  const selecionada = metasElegiveis.find((d) => d.metaId === metaId) ?? null;

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    const qtd = Number(quantidade.replace(",", "."));
    if (!selecionada?.metaId) {
      toast.error("Selecione a meta do lançamento.");
      return;
    }
    const consultorId = selecionada.consultorId ?? user?.id;
    if (!consultorId) {
      toast.error("Não foi possível identificar o consultor do lançamento.");
      return;
    }
    if (!Number.isFinite(qtd) || qtd <= 0) {
      toast.error("Informe uma quantidade/valor válido.");
      return;
    }
    if (!data) {
      toast.error("Informe a data do lançamento.");
      return;
    }

    setSalvando(true);
    const result = await criarLancamento({
      meta_id: selecionada.metaId,
      consultor_id: consultorId,
      quantidade: qtd,
      data_lancamento: data,
      observacao: observacao.trim() || undefined,
    });
    if (result.ok) {
      await refetch();
      toast.success("Lançamento registrado com sucesso.");
      setMetaId("");
      setQuantidade("");
      setObservacao("");
    } else {
      toast.error(`Não foi possível registrar o lançamento: ${result.message}`);
    }
    setSalvando(false);
  }

  return (
    <Card className="shadow-card">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Plus className="size-4 text-primary" />
          Novo lançamento
        </CardTitle>
      </CardHeader>
      <CardContent>
        {metasElegiveis.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nenhuma meta disponível para lançamento nos filtros selecionados.
          </p>
        ) : (
          <form onSubmit={salvar} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Meta (linha / período)
              </Label>
              <Select value={metaId} onValueChange={setMetaId}>
                <SelectTrigger className="h-11 w-full bg-card">
                  <SelectValue placeholder="Selecione a meta" />
                </SelectTrigger>
                <SelectContent>
                  {metasElegiveis.map((d) => (
                    <SelectItem key={d.id} value={d.metaId!}>
                      {d.linha || "—"} · {d.periodo || "—"}/{d.ano ?? "—"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="quantidade"
                className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Quantidade / valor
              </Label>
              <Input
                id="quantidade"
                inputMode="decimal"
                className="h-11"
                placeholder="0"
                value={quantidade}
                onChange={(e) => setQuantidade(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="data-lancamento"
                className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Data
              </Label>
              <Input
                id="data-lancamento"
                type="date"
                className="h-11"
                value={data}
                onChange={(e) => setData(e.target.value)}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
              <Label
                htmlFor="observacao"
                className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Observação (opcional)
              </Label>
              <Input
                id="observacao"
                className="h-11"
                placeholder="Detalhes do lançamento"
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button type="submit" className="h-11 w-full" disabled={salvando}>
                {salvando && <Loader2 className="mr-2 size-4 animate-spin" />}
                Registrar
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

function LancamentosPage() {
  const { dados, loading, error } = useTargetData();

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
        title="Lançamento e acompanhamento"
        description="Acompanhe quanto já foi realizado em relação à meta."
      />

      <FiltersBar showLinha />

      {/* 1) Lançamento e acompanhamento */}
      <section className="space-y-3">
        <NovoLancamentoCard />

        {error ? (
          <EmptyState
            icon={<ClipboardList className="size-6" />}
            title="Não foi possível carregar os lançamentos"
            description={`Erro ao consultar a base de dados: ${error}`}
          />
        ) : dados.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="size-6" />}
            title="Nenhum lançamento disponível"
            description="Não há metas com realizado na base de dados para os filtros selecionados."
          />
        ) : (
          dados.map((d) => {
            const diferenca = d.realizado - d.meta;
            return (
              <Card key={d.id} className="shadow-card">
                <CardContent className="space-y-4 p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-base font-semibold">{d.linha || "—"}</p>
                      <p className="text-xs text-muted-foreground">
                        {d.consultor || "—"} · {d.periodo || "—"}/{d.ano ?? "—"}
                      </p>
                    </div>
                    <TierBadge atingimento={d.atingimento} />
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <Metric label="Meta" value={formatCurrency(d.meta)} sub={formatNumber(d.meta)} />
                    <Metric
                      label="Realizado"
                      value={formatCurrency(d.realizado)}
                      sub={formatNumber(d.realizado)}
                    />
                    <Metric label="Atingimento" value={formatPercent(d.atingimento)} />
                    <Metric
                      label="Diferença"
                      value={formatCurrency(diferenca)}
                      sub={formatNumber(diferenca)}
                    />
                  </div>

                  <GoalProgress atingimento={d.atingimento} />
                </CardContent>
              </Card>
            );
          })
        )}
      </section>

      <Separator />

      {/* 2) Condições e exemplo de premiação — sempre ABAIXO dos lançamentos */}
      <section>
        <Card className="border-accent/40 shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Info className="size-4 text-primary" />
              Condições e exemplo de premiação
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <Condition
                titulo="Condições"
                texto="A premiação é calculada por linha de produto, conforme o atingimento da meta no período."
              />
              <Condition
                titulo="Faixas de atingimento"
                texto="80–84% → 10% · 85–89% → 20% · 90–94% → 30% · 95–99% → 50% · 100%+ → 100%."
              />
              <Condition
                titulo="Percentuais de premiação"
                texto="O percentual da faixa é aplicado sobre o prêmio base cadastrado para a linha."
              />
            </div>

            <div className="rounded-xl bg-accent-soft/60 p-4">
              <p className="text-sm font-semibold">Exemplo de cálculo</p>
              <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
                <Example label="Meta" value="R$ 100.000" />
                <Example label="Realizado" value="R$ 110.000" />
                <Example label="Atingimento" value="110%" />
              </div>
              <div className="mt-4">
                <GoalProgress atingimento={110} showLabel={false} />
                <p className="mt-2 text-xs text-muted-foreground">
                  Prêmio Estimado = Prêmio Base × Percentual de Prêmio da faixa correspondente ao
                  atingimento. Os valores de prêmio base e percentual vêm da base de dados.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function Metric({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg border bg-muted/40 p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-bold tabular-nums">{value}</p>
      {sub && <p className="text-xs text-muted-foreground">Qtde: {sub}</p>}
    </div>
  );
}

function Condition({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <p className="text-sm font-semibold">{titulo}</p>
      <p className="mt-1 text-xs text-muted-foreground">{texto}</p>
    </div>
  );
}

function Example({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-card p-3 text-center">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-bold tabular-nums">{value}</p>
    </div>
  );
}
