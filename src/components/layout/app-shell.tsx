import Link from "next/link";
import { CommandPalette } from "@/components/command/command-palette";
import { NotificationBadge } from "@/components/layout/notification-badge";
import { getLocale, t } from "@/lib/i18n";
import { appNav } from "@/lib/navigation";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <div className="mx-auto grid min-h-screen max-w-[1600px] grid-cols-12 gap-4 p-4">
        <aside className="col-span-2 rounded-2xl border border-zinc-200 bg-white p-4">
          <h1 className="mb-1 text-lg font-semibold">Agency OS</h1>
          <p className="mb-6 text-xs text-zinc-500">{t(locale, "Operating system for a lean agency")}</p>
          <nav className="space-y-1">
            {appNav.map((item) => (
              <Link key={item.href} href={item.href} className="block rounded-lg px-3 py-2 text-sm hover:bg-zinc-100">
                {t(locale, item.label)}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="col-span-8 space-y-4">
          <header className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white p-4">
            <div>
              <p className="text-sm text-zinc-500">{t(locale, "Command Center")}</p>
              <p className="text-base font-medium">{t(locale, "Agency Operations + AI")}</p>
            </div>
            <div className="flex items-center gap-2">
              <CommandPalette />
              <div className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-500">⌘K</div>
              <NotificationBadge />
            </div>
          </header>
          {children}
        </main>

        <aside className="col-span-2 space-y-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-zinc-500">{t(locale, "Quick create")}</p>
            <div className="mt-2 space-y-2 text-sm">
              <button className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-left hover:bg-zinc-50">+ Deal</button>
              <button className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-left hover:bg-zinc-50">+ Task</button>
              <button className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-left hover:bg-zinc-50">+ Ticket</button>
            </div>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-zinc-500">AI Panel</p>
            <p className="mt-2 text-sm text-zinc-600">Ask: “What should I work on first today?”</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
