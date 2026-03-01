"use client";

import type { PublicTag, RumorCategory } from "@/types";

// ADD THIS LINE HERE:
export type PollVoteValue = "true" | "false" | "unsure";
// ── Tag meta ───────────────────────────────────────────────────
export const TAG_META: Record<
  string,
  { bg: string; text: string; border: string; icon: string }
> = {
  "Under Investigation": { bg: "#0a1929", text: "#64b5f6", border: "#1565c0", icon: "🔍" },
  "Verified":            { bg: "#071a0f", text: "#66bb6a", border: "#2e7d32", icon: "✓"  },
  "False":               { bg: "#1a0a0a", text: "#ef9a9a", border: "#b71c1c", icon: "✗"  },
  "Misleading":          { bg: "#1a1200", text: "#ffcc02", border: "#e65100", icon: "⚠"  },
  "Removed":             { bg: "#111",    text: "#555",    border: "#333",    icon: "—"  },
  // Key fix: Standardized key to "Pending Review" to match DB defaults
  "Pending Review":      { bg: "#1a1200", text: "#e8a020", border: "#e8a02066", icon: "🕒" },
};

export const CAT_COLORS: Record<string, string> = {
  Academic: "#e8a020", Housing: "#4a90d9", Administration: "#9b6dff",
  Faculty: "#f06292", "Student Life": "#26c87a", Sports: "#ff7043",
  Finance: "#ef5350", Other: "#78909c",
};

// ── TagPill ────────────────────────────────────────────────────
export function TagPill({ tag }: { tag: PublicTag | string | null }) {
  const commonStyles: React.CSSProperties = {
    fontSize: 10,
    letterSpacing: "0.12em",
    padding: "4px 10px",
    borderRadius: 2,
    whiteSpace: "nowrap",
    fontWeight: 700,
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
  };

  // If tag is null, undefined, or an empty string, default to Pending Review
  const effectiveTag = !tag || tag.trim() === "" ? "Pending Review" : tag;
  const m = TAG_META[effectiveTag] || TAG_META["Pending Review"];

  return (
    <span className="mono" style={{ 
      ...commonStyles, 
      background: m.bg, 
      color: m.text, 
      border: `1px solid ${m.border}` 
    }}>
      <span style={{ fontSize: 12 }}>{m.icon}</span> {effectiveTag.toUpperCase()}
    </span>
  );
}

// ── CatChip ────────────────────────────────────────────────────
export function CatChip({ cat }: { cat: RumorCategory }) {
  const color = CAT_COLORS[cat] ?? "var(--t2)";
  return (
    <span className="mono" style={{ 
      fontSize: 10, 
      fontWeight: 600,
      letterSpacing: "0.08em", 
      padding: "4px 10px", 
      background: "rgba(255,255,255,0.03)", 
      color, 
      border: `1px solid ${color}66`,
      borderRadius: 2, 
      whiteSpace: "nowrap" 
    }}>
      {cat.toUpperCase()}
    </span>
  );
}

// ── RiskBar ────────────────────────────────────────────────────
export function RiskBar({ score }: { score: number }) {
  const color = score >= 70 ? "#ef4444" : score >= 40 ? "var(--gold)" : "#22c55e";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ flex: 1, height: 4, background: "rgba(255,255,255,0.1)", borderRadius: 2, overflow: "hidden" }}>
        <div 
          style={{ 
            width: `${score}%`, 
            height: "100%", 
            background: color, 
            boxShadow: `0 0 8px ${color}66`, 
            transition: "width 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)" 
          }} 
        />
      </div>
      <span className="mono" style={{ 
        fontSize: 11, 
        fontWeight: 700,
        color, 
        letterSpacing: "0.1em", 
        minWidth: 65 
      }}>
        RISK {score}
      </span>
    </div>
  );
}

// ── HR ─────────────────────────────────────────────────────────
export function HR({ amber }: { amber?: boolean }) {
  return (
    <div style={{ 
      height: amber ? 2 : 1, 
      background: amber 
        ? "linear-gradient(90deg, var(--gold), var(--gold2) 40%, rgba(212,146,10,0.1))" 
        : "var(--b1)",
      margin: "12px 0" 
    }} />
  );
}

// ── timeAgo ───────────────────────────────────────────────────
export function timeAgo(d: string | Date): string {
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 8400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}