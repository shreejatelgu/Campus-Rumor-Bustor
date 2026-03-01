"use client";

import { useState, useTransition } from "react";
import type { IRumor, RumorCategory, PublicTag } from "@/types";
import { RumorCard } from "@/components/RumorCard";
import { HR } from "@/components/ui";

const CATEGORIES: RumorCategory[] = [
  "Academic","Housing","Administration","Faculty","Student Life","Sports","Finance","Other",
];
const TAGS: PublicTag[] = ["Under Investigation","Verified","False","Misleading"];

interface Props {
  initialRumors: IRumor[];
}

export function DashboardClient({ initialRumors }: Props) {
  const [rumors, setRumors] = useState<IRumor[]>(initialRumors);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [tag, setTag] = useState("");
  const [sort, setSort] = useState("heat");
  const [isPending, startTransition] = useTransition();

  const refetch = (params: { q: string; cat: string; tag: string; sort: string }) => {
    startTransition(async () => {
      const p = new URLSearchParams({ sort: params.sort });
      if (params.cat) p.set("category", params.cat);
      if (params.tag) p.set("tag", params.tag === "pending" ? "null" : params.tag);
      if (params.q) p.set("search", params.q);
      try {
        const res = await fetch(`/api/rumors?${p}`);
        const data = await res.json() as { rumors: IRumor[] };
        setRumors(data.rumors ?? []);
      } catch { /* stay current */ }
    });
  };

  const handleQ = (v: string) => { setQ(v); refetch({ q: v, cat, tag, sort }); };
  const handleCat = (v: string) => { setCat(v); refetch({ q, cat: v, tag, sort }); };
  const handleTag = (v: string) => { setTag(v); refetch({ q, cat, tag: v, sort }); };
  const handleSort = (v: string) => { setSort(v); refetch({ q, cat, tag, sort: v }); };

  // Desktop Optimized Input Styles
  const fs: React.CSSProperties = {
    background: "var(--s2)",
    border: "1px solid var(--b1)",
    padding: "10px 14px",
    fontSize: 13,
    color: "var(--t1)",
    outline: "none",
    fontFamily: "'Crimson Pro', Georgia, serif",
    cursor: "pointer",
    borderRadius: 1,
  };

  return (
    <div style={{ 
      maxWidth: 1440, // Expanded for Desktop
      margin: "0 auto", 
      padding: "40px 40px 100px" 
    }}>

      {/* Header Section */}
      <div style={{ marginBottom: 40 }}>
        <div style={{ 
          display: "flex", 
          alignItems: "flex-end", 
          justifyContent: "space-between", 
          marginBottom: 14 
        }}>
          <div>
            <h2 className="serif" style={{ fontSize: 48, fontWeight: 900, lineHeight: 1, letterSpacing: "-0.02em" }}>
              Morning Dispatch
            </h2>
            <p className="mono" style={{ fontSize: 10, color: "var(--gold)", marginTop: 8, letterSpacing: "0.2em" }}>
              VERIFIED CAMPUS INTELLIGENCE
            </p>
          </div>
          <span className="mono" style={{ fontSize: 11, color: "var(--t4)", letterSpacing: "0.1em", borderBottom: "1px solid var(--gold2)", paddingBottom: 4 }}>
            {new Date().toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric", year:"numeric" }).toUpperCase()}
          </span>
        </div>
        <HR amber />
      </div>

      {/* Control Bar (Filters) */}
      <div style={{ 
        background: "var(--s1)", 
        border: "1px solid var(--b1)", 
        padding: "16px", 
        marginBottom: 32, 
        display: "flex", 
        alignItems: "center",
        gap: 12, 
        borderRadius: 1,
        boxShadow: "0 4px 20px rgba(0,0,0,0.05)"
      }}>
        {/* Search is wider on desktop */}
        <input
          value={q} onChange={(e) => handleQ(e.target.value)}
          placeholder="Search the archives..."
          style={{ ...fs, flex: "3", background: "var(--s3)", minWidth: 300 }}
        />
        
        <select value={cat} onChange={(e) => handleCat(e.target.value)} style={{...fs, flex: "1"}}>
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>

        <select value={tag} onChange={(e) => handleTag(e.target.value)} style={{...fs, flex: "1"}}>
          <option value="">Filter by Status</option>
          <option value="pending">Pending Review</option>
          {TAGS.map((t) => <option key={t as string}>{t}</option>)}
        </select>

        <select value={sort} onChange={(e) => handleSort(e.target.value)} style={{...fs, flex: "1"}}>
          <option value="heat">🔥 Hottest</option>
          <option value="new">🕐 Newest</option>
          <option value="views">👁 Most Viewed</option>
        </select>

        <div style={{ paddingLeft: 20, borderLeft: "1px solid var(--b2)", height: 30, display: "flex", alignItems: "center" }}>
           <span className="mono" style={{ fontSize: 9, color: "var(--t4)", whiteSpace: "nowrap" }}>
            {isPending ? "FETCHING..." : `${rumors.length} ENTRIES`}
          </span>
        </div>
      </div>

      {/* News Grid */}
      {rumors.length === 0 ? (
        <div style={{ textAlign: "center", padding: "120px 0", border: "1px solid var(--b1)", background: "var(--s1)" }}>
          <div className="serif" style={{ fontSize: 32, color: "var(--t4)", marginBottom: 12 }}>No Records Found</div>
          <div className="mono" style={{ fontSize: 11, color: "var(--gold)" }}>THE WIRES ARE QUIET</div>
        </div>
      ) : (
        <div style={{ 
          display: "grid", 
          // Forces 3 columns on standard desktop, 4 on ultra-wide
          gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))", 
          gap: 24, 
          opacity: isPending ? 0.6 : 1, 
          transition: "opacity 0.3s ease" 
        }}>
          {rumors.map((r, i) => <RumorCard key={r._id} rumor={r} delay={i * 40} />)}
        </div>
      )}
    </div>
  );
}