"use client";

import { useEffect, useMemo, useState } from "react";

type SearchResult = {
  id: string;
  type: string;
  title: string;
  href: string;
};

export function CommandPalette() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);

  const trimmed = useMemo(() => query.trim(), [query]);

  useEffect(() => {
    if (trimmed.length < 2) {
      return;
    }

    const handle = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, { cache: "no-store" });
      const json = (await res.json()) as { data?: SearchResult[] };
      setResults(json.data ?? []);
      setOpen(true);
    }, 180);

    return () => clearTimeout(handle);
  }, [trimmed]);

  return (
    <div className="relative">
      <input
        value={query}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onChange={(e) => {
          const next = e.target.value;
          setQuery(next);
          if (next.trim().length < 2) setResults([]);
        }}
        placeholder="Search projects, tickets, deals..."
        className="w-64 rounded-lg border border-zinc-300 px-3 py-2 text-sm"
      />
      {open && results.length > 0 ? (
        <div className="absolute right-0 z-20 mt-2 max-h-72 w-80 overflow-auto rounded-xl border border-zinc-200 bg-white p-2 shadow-lg">
          {results.map((result) => (
            <a key={`${result.type}-${result.id}`} href={result.href} className="block rounded-lg px-3 py-2 hover:bg-zinc-50">
              <p className="text-xs text-zinc-500">{result.type}</p>
              <p className="text-sm font-medium text-zinc-900">{result.title}</p>
            </a>
          ))}
        </div>
      ) : null}
    </div>
  );
}
