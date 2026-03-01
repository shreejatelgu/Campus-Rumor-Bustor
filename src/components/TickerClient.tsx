"use client";

interface Item { title: string; heatScore: number }

export function TickerClient({ items }: { items: Item[] }) {
  if (!items.length) {
    return <div style={{ height: 22, background: "var(--gold)" }} />;
  }

  const msg    = items.map((r) => `🔥 ${r.title}  [heat: ${r.heatScore}]`).join("   ·   ");
  const doubled = `${msg}   ·   ${msg}`;

  return (
    <div style={{ background: "var(--gold)", height: 22, overflow: "hidden", display: "flex", alignItems: "center" }}>
      <div
        className="mono"
        style={{ fontSize:8, color:"#000", fontWeight:600, letterSpacing:"0.1em", whiteSpace:"nowrap", animation:"ticker 60s linear infinite" }}
      >
        BREAKING: {doubled}
      </div>
    </div>
  );
}