import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";

export async function GET() {
  const workspace = await requireWorkspace();

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let ticks = 0;
      const send = async () => {
        const events = await db.aIEvent.findMany({
          where: { workspaceId: workspace.id },
          orderBy: { createdAt: "desc" },
          take: 10,
        });

        controller.enqueue(encoder.encode(`data: ${JSON.stringify(events)}\n\n`));
        ticks += 1;

        if (ticks >= 12) {
          controller.close();
          return;
        }

        setTimeout(send, 5000);
      };

      void send();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
