import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";
import { requireWorkspace } from "@/lib/api/workspace";
import { getLocale } from "@/lib/i18n";
import { createChannelAction, sendMessageAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function ChatPage({ searchParams }: { searchParams: Promise<{ channelId?: string }> }) {
  const workspace = await requireWorkspace();
  const locale = await getLocale();
  const { channelId } = await searchParams;

  const channels = await db.chatChannel.findMany({
    where: { workspaceId: workspace.id },
    include: { _count: { select: { messages: true } }, project: true, ticket: true },
    orderBy: { createdAt: "asc" },
  });

  const selectedChannel = channels.find((c) => c.id === channelId) ?? channels[0] ?? null;

  const [projects, tickets, messages] = await Promise.all([
    db.project.findMany({ where: { workspaceId: workspace.id }, orderBy: { updatedAt: "desc" }, take: 50 }),
    db.ticket.findMany({ where: { workspaceId: workspace.id }, orderBy: { updatedAt: "desc" }, take: 50 }),
    selectedChannel
      ? db.chatMessage.findMany({
          where: { channelId: selectedChannel.id },
          include: { author: { select: { name: true } } },
          orderBy: { createdAt: "asc" },
          take: 200,
        })
      : Promise.resolve([]),
  ]);

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <Card className="lg:col-span-3">
        <CardTitle>{locale === "el" ? "Κανάλια" : "Channels"}</CardTitle>
        <div className="mt-3 space-y-2 text-sm">
          {channels.map((channel) => (
            <a
              key={channel.id}
              href={`/chat?channelId=${channel.id}`}
              className={`block rounded-lg border px-3 py-2 ${selectedChannel?.id === channel.id ? "border-zinc-400 bg-zinc-50" : "border-zinc-200"}`}
            >
              <p className="font-medium">#{channel.name}</p>
              <p className="text-xs text-zinc-500">{channel._count.messages} messages</p>
            </a>
          ))}
        </div>

        <form action={createChannelAction} className="mt-4 space-y-2 border-t border-zinc-200 pt-4">
          <CardDescription>Create channel</CardDescription>
          <input name="name" placeholder="channel-name" className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" required />
          <select name="projectId" className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm">
            <option value="">No project link</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
          <select name="ticketId" className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm">
            <option value="">No ticket link</option>
            {tickets.map((ticket) => (
              <option key={ticket.id} value={ticket.id}>
                {ticket.title}
              </option>
            ))}
          </select>
          <button className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm">Create</button>
        </form>
      </Card>

      <Card className="lg:col-span-9">
        <CardTitle>{selectedChannel ? `#${selectedChannel.name}` : "No channel yet"}</CardTitle>
        <CardDescription>
          {selectedChannel
            ? `Linked context: ${selectedChannel.project?.name ?? "No project"} • ${selectedChannel.ticket?.title ?? "No ticket"}`
            : "Create your first channel to start internal collaboration"}
        </CardDescription>

        <div className="mt-4 max-h-[520px] space-y-3 overflow-auto">
          {messages.map((message) => (
            <div key={message.id} className="rounded-lg border border-zinc-200 p-3 text-sm">
              <p className="font-medium">{message.author?.name ?? "System"}</p>
              <p>{message.body}</p>
            </div>
          ))}
        </div>

        {selectedChannel ? (
          <form action={sendMessageAction} className="mt-4 flex gap-2">
            <input type="hidden" name="channelId" value={selectedChannel.id} />
            <input name="body" className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm" placeholder="Message #channel" required />
            <button className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white">Send</button>
          </form>
        ) : null}
      </Card>
    </div>
  );
}
