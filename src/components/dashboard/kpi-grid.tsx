import { Card } from "@/components/ui/card";

type Kpi = { label: string; value: string; delta?: string };

export function KpiGrid({ items }: { items: Kpi[] }) {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {items.map((kpi) => (
        <Card key={kpi.label}>
          <p className="text-xs uppercase tracking-wide text-zinc-500">{kpi.label}</p>
          <p className="mt-2 text-2xl font-semibold">{kpi.value}</p>
          {kpi.delta ? <p className="mt-1 text-xs text-zinc-500">{kpi.delta}</p> : null}
        </Card>
      ))}
    </div>
  );
}
