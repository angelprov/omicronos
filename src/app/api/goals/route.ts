import { ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";

type GoalNodeInput = {
  id?: string;
  title: string;
  type: "GOAL" | "INITIATIVE" | "TASK";
  status: "PLANNED" | "ACTIVE" | "DONE";
  parentId?: string;
  kpi?: string;
  sortOrder?: number;
};

const defaultGraph: GoalNodeInput[] = [
  { title: "Reach €5k MRR", type: "GOAL", status: "ACTIVE", kpi: "MRR", sortOrder: 0 },
  { title: "Improve close rate", type: "INITIATIVE", status: "ACTIVE", parentId: undefined, sortOrder: 1 },
  { title: "Run weekly follow-up system", type: "TASK", status: "PLANNED", parentId: undefined, sortOrder: 2 },
];

export async function GET() {
  const workspace = await requireWorkspace();
  let nodes = await db.goalNode.findMany({ where: { workspaceId: workspace.id }, orderBy: { sortOrder: "asc" } });

  if (nodes.length === 0) {
    for (const node of defaultGraph) {
      await db.goalNode.create({
        data: {
          workspaceId: workspace.id,
          title: node.title,
          type: node.type,
          status: node.status,
          parentId: node.parentId,
          kpi: node.kpi,
          sortOrder: node.sortOrder ?? 0,
        },
      });
    }
    nodes = await db.goalNode.findMany({ where: { workspaceId: workspace.id }, orderBy: { sortOrder: "asc" } });
  }

  return ok(nodes);
}

export async function POST(request: Request) {
  const workspace = await requireWorkspace();
  const body = (await request.json().catch(() => ({}))) as { nodes?: GoalNodeInput[] };
  const nodes = body.nodes ?? defaultGraph;

  await db.goalNode.deleteMany({ where: { workspaceId: workspace.id } });
  for (const [index, node] of nodes.entries()) {
    await db.goalNode.create({
      data: {
        workspaceId: workspace.id,
        title: node.title,
        type: node.type,
        status: node.status,
        parentId: node.parentId,
        kpi: node.kpi,
        sortOrder: node.sortOrder ?? index,
      },
    });
  }

  await db.aIEvent.create({
    data: {
      workspaceId: workspace.id,
      eventType: "goal_graph.updated",
      title: "Goal graph updated",
      detail: `${nodes.length} nodes saved`,
    },
  });

  return ok({ saved: nodes.length });
}
