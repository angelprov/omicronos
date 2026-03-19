import { Card, CardTitle } from "@/components/ui/card";

type Item = {
  id: string;
  entityType: string;
  action: string;
  createdAt: Date;
};

export function AuditTimeline({ title, items }: { title: string; items: Item[] }) {
  return (
    <Card>
      <CardTitle>{title}</CardTitle>
      <div className="mt-3 space-y-2">
        {items.length === 0 ? (
          <p className="text-sm text-zinc-500">No activity yet.</p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="rounded-lg border border-zinc-200 p-2 text-xs text-zinc-600">
              <p className="font-medium text-zinc-800">{item.entityType}</p>
              <p>{item.action}</p>
              <p>{item.createdAt.toLocaleString()}</p>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
