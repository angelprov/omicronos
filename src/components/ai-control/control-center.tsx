"use client";

import { useEffect, useState } from "react";
import { GoalGraphCanvas } from "@/components/ai-control/goal-graph-canvas";

type TimelineItem = { at: string; type: string; title: string; detail: string };
type GoalNode = { id: string; title: string; type: "goal" | "initiative" | "task"; status: "planned" | "active" | "done"; parentId?: string };

export function AIControlCenter() {
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [goals, setGoals] = useState<GoalNode[]>([]);
  const [mode, setMode] = useState("Advisor");
  const [sim, setSim] = useState<string>("No simulation yet");
  const [swarm, setSwarm] = useState<string>("No swarm plan yet");

  async function loadAll() {
    const [timelineRes, goalsRes, modeRes] = await Promise.all([
      fetch("/api/ai/timeline", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/goals", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/ai/mode", { cache: "no-store" }).then((r) => r.json()),
    ]);

    setTimeline(timelineRes.data ?? []);
    setGoals(goalsRes.data ?? []);
    setMode(modeRes.data?.mode ?? "Advisor");
  }

  useEffect(() => {
    const init = setTimeout(() => {
      void loadAll();
    }, 0);

    const id = setInterval(() => {
      void loadAll();
    }, 5000);

    return () => {
      clearTimeout(init);
      clearInterval(id);
    };
  }, []);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <p className="text-sm font-semibold">Operator mode</p>
          <p className="text-xs text-zinc-500">Current: {mode}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {["Advisor", "Closer", "Delivery Manager", "Risk Sentinel"].map((m) => (
              <button
                key={m}
                className="rounded-lg border border-zinc-300 px-2 py-1 text-xs"
                onClick={async () => {
                  await fetch("/api/ai/mode", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ mode: m }),
                  });
                  setMode(m);
                }}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4 xl:col-span-2">
          <p className="text-sm font-semibold">Natural language command runtime</p>
          <div className="mt-3 flex gap-2">
            <input id="cmd" className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm" placeholder="create task Review weekly funnel" />
            <button
              className="rounded-lg bg-zinc-900 px-3 py-2 text-sm text-white"
              onClick={async () => {
                const el = document.getElementById("cmd") as HTMLInputElement | null;
                if (!el?.value) return;
                await fetch("/api/ai/command", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ command: el.value }),
                });
                el.value = "";
                loadAll();
              }}
            >
              Execute
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <p className="text-sm font-semibold">Goal graph canvas</p>
          <div className="mt-3">
            <GoalGraphCanvas nodes={goals} />
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <p className="text-sm font-semibold">What-if simulator</p>
            <button
              className="mt-3 rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              onClick={async () => {
                const res = await fetch("/api/ai/simulate", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ priceIncreasePct: 15, automationBoostPct: 20 }),
                }).then((r) => r.json());
                setSim(JSON.stringify(res.data, null, 2));
              }}
            >
              Run simulation
            </button>
            <pre className="mt-3 overflow-auto rounded-lg bg-zinc-50 p-2 text-[11px]">{sim}</pre>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <p className="text-sm font-semibold">Multi-agent swarm</p>
            <button
              className="mt-3 rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              onClick={async () => {
                const res = await fetch("/api/ai/swarm", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ objective: "Increase delivery velocity and close more deals" }),
                }).then((r) => r.json());
                setSwarm(JSON.stringify(res.data, null, 2));
              }}
            >
              Run swarm
            </button>
            <pre className="mt-3 overflow-auto rounded-lg bg-zinc-50 p-2 text-[11px]">{swarm}</pre>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-4">
        <p className="text-sm font-semibold">Live copilot timeline</p>
        <div className="mt-3 space-y-2">
          {timeline.map((item, idx) => (
            <div key={`${item.at}-${idx}`} className="rounded-lg border border-zinc-200 p-2 text-xs">
              <p className="font-medium">{item.title}</p>
              <p className="text-zinc-500">{item.type} • {new Date(item.at).toLocaleString()} • {item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
