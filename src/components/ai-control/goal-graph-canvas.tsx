"use client";

type GoalNode = {
  id: string;
  title: string;
  type: "goal" | "initiative" | "task";
  status: "planned" | "active" | "done";
  parentId?: string;
  kpi?: string;
};

export function GoalGraphCanvas({ nodes }: { nodes: GoalNode[] }) {
  const levels: Record<GoalNode["type"], number> = { goal: 0, initiative: 1, task: 2 };
  const sorted = [...nodes].sort((a, b) => levels[a.type] - levels[b.type]);

  const positions = new Map<string, { x: number; y: number }>();
  sorted.forEach((node, idx) => {
    const x = 120 + levels[node.type] * 260;
    const y = 70 + (idx % 6) * 90;
    positions.set(node.id, { x, y });
  });

  return (
    <svg viewBox="0 0 900 600" className="h-[420px] w-full rounded-xl border border-zinc-200 bg-white">
      {sorted.map((node) => {
        if (!node.parentId) return null;
        const p = positions.get(node.parentId);
        const c = positions.get(node.id);
        if (!p || !c) return null;

        return <line key={`${node.id}-line`} x1={p.x + 100} y1={p.y + 20} x2={c.x} y2={c.y + 20} stroke="#d4d4d8" strokeWidth="2" />;
      })}

      {sorted.map((node) => {
        const p = positions.get(node.id)!;
        const fill = node.status === "done" ? "#dcfce7" : node.status === "active" ? "#dbeafe" : "#f4f4f5";
        return (
          <g key={node.id}>
            <rect x={p.x} y={p.y} width={190} height={44} rx={10} fill={fill} stroke="#e4e4e7" />
            <text x={p.x + 10} y={p.y + 18} fontSize="11" fill="#52525b">
              {node.type.toUpperCase()}
            </text>
            <text x={p.x + 10} y={p.y + 33} fontSize="12" fill="#111827">
              {node.title.slice(0, 28)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
