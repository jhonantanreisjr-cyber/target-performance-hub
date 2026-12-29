import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Pencil, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FiltersBar } from "@/components/target/filters";
import { EmptyState, GoalProgress, PageHeader, TierBadge } from "@/components/target/ui-blocks";
import { atualizarMeta, premioDaLinha, useTargetData } from "@/lib/target-data";
import { formatCurrency, formatPercent } from "@/lib/target-format";
import type { VisaoMeta } from "@/lib/target-types";

export const Route = createFileRoute("/app/metas")({
  head: () => ({
    meta: [
      { title: "Metas — TARGET Performance Hub" },
      {
        name: "description",
        content:
          "Consulte metas por ano, período, consultor e linha, com realizado, atingimento e prêmio estimado.",
      },
      { property: "og:title", content: "Metas — TARGET Performance Hub" },
      {
        property: "og:description",
        content: "Metas, realizado, atingimento e prêmio por linha de produto.",
      },
    ],
  }),
  component: MetasPage,
});

function MetasPage() {
  const { dados, loading, error, refetch } = useTargetData();
  const [editando, setEditando] = useState<VisaoMeta | null>(null);
  const [novoValor, setNovoValor] = useState("");
  const [salvando, setSalvando] = useState(false);

  function abrirEdicao(d: VisaoMeta) {
    setEditando(d);
    setNovoValor(String(d.meta));
  }

  async function salvarMeta() {
    if (!editando?.metaId) return;
    const valor = Number(novoValor.replace(",", "."));
    if (!Number.isFinite(valor) || valor < 0) {
      toast.error("Informe um valor de meta válido.");
      return;
    }
    setSalvando(true);
    // Atualiza somente a meta — o realizado nunca é alterado aqui.
    const result = await atualizarMeta(editando.metaId, valor);
    if (result.ok) {
      await refetch();
      toast.success("Meta atualizada com sucesso.");
      setEditando(null);
    } else {
      toast.error(`Não foi possível atualizar a meta: ${result.message}`);
    }
    setSalvando(false);
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Metas" description="Metas por ano, período, consultor e linha." />
      <FiltersBar showLinha />

      {error ? (
        <EmptyState
          icon={<Target className="size-6" />}
          title="Não foi possível carregar as metas"
          description={`Erro ao consultar a base de dados: ${error}`}
        />
      ) : dados.length === 0 ? (
        <EmptyState
          icon={<Target className="size-6" />}
          title="Nenhuma meta encontrada"
          description="Não há metas na base de dados para os filtros selecionados."
        />
      ) : (
        <>
          {/* Tabela — desktop */}
          <Card className="hidden overflow-hidden shadow-card lg:block">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ano</TableHead>
                    <TableHead>Período</TableHead>
                    <TableHead>Consultor</TableHead>
                    <TableHead>Linha</TableHead>
                    <TableHead className="text-right">Meta</TableHead>
                    <TableHead className="text-right">Realizado</TableHead>
                    <TableHead className="text-right">Atingimento</TableHead>
                    <TableHead className="text-right">Prêmio Base</TableHead>
                    <TableHead className="text-right">% Prêmio</TableHead>
                    <TableHead className="text-right">Prêmio Estimado</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dados.map((d) => {
                    const premio = premioDaLinha(d);
                    return (
                      <TableRow key={d.id}>
                        <TableCell>{d.ano ?? "—"}</TableCell>
                        <TableCell>{d.periodo || "—"}</TableCell>
                        <TableCell>{d.consultor || "—"}</TableCell>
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
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Editar meta"
                            disabled={!d.metaId}
                            onClick={() => abrirEdicao(d)}
                          >
                            <Pencil className="size-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </Card>

          {/* Cards — mobile */}
          <div className="space-y-3 lg:hidden">
            {dados.map((d) => {
              const premio = premioDaLinha(d);
              return (
                <Card key={d.id} className="shadow-card">
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{d.linha || "—"}</p>
                        <p className="text-xs text-muted-foreground">
                          {d.consultor || "—"} · {d.periodo || "—"}/{d.ano ?? "—"}
                        </p>
                      </div>
                      <TierBadge atingimento={d.atingimento} />
                    </div>
                    <GoalProgress atingimento={d.atingimento} />
                    <dl className="grid grid-cols-2 gap-2 text-sm">
                      <Item label="Meta" value={formatCurrency(d.meta)} />
                      <Item label="Realizado" value={formatCurrency(d.realizado)} />
                      <Item label="Prêmio Base" value={formatCurrency(d.premio_base)} />
                      <Item label="% Prêmio" value={formatPercent(premio.percentual)} />
                      <Item label="Prêmio Estimado" value={formatCurrency(premio.estimado)} />
                    </dl>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      disabled={!d.metaId}
                      onClick={() => abrirEdicao(d)}
                    >
                      <Pencil className="mr-2 size-4" /> Editar meta
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Edição de meta — altera apenas public.metas e recarrega a view */}
      <Dialog open={!!editando} onOpenChange={(o) => !o && setEditando(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar meta</DialogTitle>
            <DialogDescription>
              {editando
                ? `${editando.linha || "—"} · ${editando.consultor || "—"} · ${editando.periodo || "—"}/${editando.ano ?? "—"}`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="nova-meta">Novo valor da meta</Label>
            <Input
              id="nova-meta"
              inputMode="decimal"
              className="h-12"
              value={novoValor}
              onChange={(e) => setNovoValor(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Somente a meta será alterada. O realizado não é modificado.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditando(null)} disabled={salvando}>
              Cancelar
            </Button>
            <Button onClick={salvarMeta} disabled={salvando}>
              {salvando && <Loader2 className="mr-2 size-4 animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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
