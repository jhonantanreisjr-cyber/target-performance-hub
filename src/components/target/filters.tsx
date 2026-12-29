import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useTargetData, type Filtros } from "@/lib/target-data";

type FilterFieldProps = {
  label: string;
  placeholder: string;
  campo: keyof Filtros;
  options: string[];
};

function FilterField({ label, placeholder, campo, options }: FilterFieldProps) {
  const { filtros, setFiltro, loading } = useTargetData();
  const empty = options.length === 0;
  const value = filtros[campo];

  return (
    <div className="w-full space-y-1.5">
      <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </Label>
      <Select
        value={value ?? "todos"}
        onValueChange={(v) => setFiltro(campo, v)}
        disabled={empty}
      >
        <SelectTrigger className="h-11 w-full bg-card">
          <SelectValue placeholder={empty ? (loading ? "Carregando…" : "Sem dados") : placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todos">Todos</SelectItem>
          {options.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function FiltersBar({
  showConsultor = true,
  showLinha = false,
}: {
  showConsultor?: boolean;
  showLinha?: boolean;
}) {
  const { options } = useTargetData();

  return (
    <div className="rounded-xl border bg-card p-4 shadow-card">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <FilterField label="Ano" placeholder="Selecione o ano" campo="ano" options={options.anos} />
        <FilterField
          label="Período"
          placeholder="Selecione o período"
          campo="periodo"
          options={options.periodos}
        />
        {showConsultor && (
          <FilterField
            label="Consultor"
            placeholder="Selecione o consultor"
            campo="consultor"
            options={options.consultores}
          />
        )}
        {showLinha && (
          <FilterField
            label="Linha"
            placeholder="Selecione a linha"
            campo="linha"
            options={options.linhas}
          />
        )}
      </div>
    </div>
  );
}
