"use client";

import { useState, useEffect } from "react";
import type { IRumorAdmin, PublicTag, IVerificationSource } from "@/types";
import { TagPill, CatChip, RiskBar, HR, TAG_META } from "@/components/ui";

const ALL_TAGS = Object.keys(TAG_META) as PublicTag[];

// --- Sub-component for each Rumor Row ---
function AdminRow({ rumor, onSave }: { rumor: IRumorAdmin; onSave: (id: string, patch: object) => void }) {
  const [open, setOpen] = useState(false);
  const [tag, setTag] = useState<PublicTag | null>(rumor.publicTag);
  const [note, setNote] = useState(rumor.moderatorNote ?? "");
  const [newSrc, setNewSrc] = useState("");
  const [sources, setSources] = useState<IVerificationSource[]>(rumor.verificationSources ?? []);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const res = await fetch(`/api/admin/rumors/${rumor._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publicTag: tag, moderatorNote: note, verificationSources: sources }),
    });
    if (res.ok) { 
      const data = await res.json(); 
      onSave(rumor._id, data.rumor); 
      setOpen(false);
    }
    setSaving(false);
  };

  return (
    <div style={{ 
      border: `1px solid ${open ? "var(--gold)" : "var(--b1)"}`, 
      marginBottom: 10, 
      borderRadius: 1, 
      background: open ? "var(--s2)" : "var(--s1)",
      transition: "all 0.2s ease" 
    }}>
      {/* Table Header Row */}
      <div 
        onClick={() => setOpen(o => !o)} 
        style={{ 
          display: "grid", 
          gridTemplateColumns: "6px 1.5fr 1fr 120px 40px", 
          alignItems: "center", 
          gap: 20, 
          padding: "16px 24px", 
          cursor: "pointer" 
        }}
      >
        <div style={{ height: 40, background: rumor.riskScore >= 70 ? "#ef4444" : rumor.riskScore >= 40 ? "var(--gold)" : "#22c55e", borderRadius: 4 }} />
        
        <div style={{ minWidth: 0 }}>
          <div className="serif" style={{ fontSize: 16, fontWeight: 800, color: "var(--t1)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {rumor.title}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <CatChip cat={rumor.category} />
            <TagPill tag={rumor.publicTag} />
          </div>
        </div>

        <div className="desktop-only">
          <div className="mono" style={{ fontSize: 8, color: "var(--t4)", marginBottom: 4 }}>AI CONFIDENCE</div>
          <RiskBar score={rumor.riskScore} />
        </div>

        <div style={{ textAlign: "right" }}>
          <span className="mono" style={{ fontSize: 10, color: "var(--t3)" }}>
            {new Date(rumor.createdAt).toLocaleDateString()}
          </span>
        </div>

        <div className="mono" style={{ fontSize: 12, color: "var(--gold)", textAlign: "center" }}>
          {open ? "—" : "+"}
        </div>
      </div>

      {/* Expanded Editor Area */}
      {open && (
        <div style={{ 
          borderTop: "1px solid var(--b1)", 
          padding: "32px", 
          display: "grid", 
          gridTemplateColumns: "1.2fr 1fr", 
          gap: 40 
        }}>
          {/* Left Column: Content & Notes */}
          <div>
            <div className="mono" style={{ fontSize: 9, color: "var(--gold)", marginBottom: 8 }}>ORIGINAL REPORT</div>
            <p className="crimson" style={{ fontSize: 16, color: "var(--t2)", lineHeight: 1.6, marginBottom: 24, padding: "16px", background: "var(--s1)", border: "1px solid var(--b2)" }}>
              {rumor.description}
            </p>

            <div className="mono" style={{ fontSize: 9, color: "var(--gold)", marginBottom: 8 }}>MODERATOR EDITORIAL NOTE</div>
            <textarea 
              value={note} onChange={(e) => setNote(e.target.value)} 
              rows={4} 
              style={{ background: "var(--s3)", border: "1px solid var(--b2)", color: "var(--t1)", padding: "12px", fontSize: 15, fontFamily: "'Crimson Pro', serif", width: "100%", borderRadius: 1 }}
            />
          </div>

          {/* Right Column: Controls & Tags */}
          <div style={{ borderLeft: "1px solid var(--b2)", paddingLeft: 40 }}>
            <div className="mono" style={{ fontSize: 9, color: "var(--gold)", marginBottom: 12 }}>VERIFICATION STATUS</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 24 }}>
              {ALL_TAGS.map((t) => {
                const m = TAG_META[t as string]!;
                const active = tag === t;
                return (
                  <button key={t} onClick={() => setTag(active ? null : t)} style={{ 
                    fontFamily: "'JetBrains Mono', monospace", fontSize: 9, padding: "8px 14px", 
                    border: `1px solid ${active ? m.border : "var(--b2)"}`,
                    background: active ? m.bg : "transparent",
                    color: active ? m.text : "var(--t3)",
                    cursor: "pointer"
                  }}>
                    {m.icon} {t}
                  </button>
                );
              })}
            </div>

            <div className="mono" style={{ fontSize: 9, color: "var(--gold)", marginBottom: 12 }}>SOURCES ({sources.length})</div>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <input value={newSrc} onChange={(e) => setNewSrc(e.target.value)} placeholder="Add URL or Title..." style={{ background: "var(--s1)", border: "1px solid var(--b2)", color: "#fff", padding: "8px", flex: 1, fontSize: 12 }} />
              <button onClick={() => { if(newSrc) setSources([...sources, {title: newSrc, url: "#"}]); setNewSrc(""); }} style={{ background: "var(--gold)", border: "none", padding: "0 15px", cursor: "pointer", fontWeight: 700 }}>+</button>
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 40 }}>
              <button onClick={save} disabled={saving} style={{ background: "var(--gold)", color: "#000", border: "none", padding: "12px 24px", fontWeight: 800, cursor: "pointer", flex: 1 }}>
                {saving ? "SYNCING..." : "COMMIT CHANGES"}
              </button>
              <button onClick={() => setOpen(false)} style={{ background: "transparent", color: "var(--t3)", border: "1px solid var(--b1)", padding: "12px 20px", cursor: "pointer" }}>DISCARD</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- Main Dashboard Component ---
export function AdminClient() {
  const [rumors, setRumors] = useState<IRumorAdmin[]>([]);
  const [stats, setStats] = useState({ total: 0, pendingReview: 0, highRisk: 0, verified: 0, false_: 0, misleading: 0 });
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/rumors").then(r => r.json()),
      fetch("/api/admin/stats").then(r => r.json()),
    ]).then(([rumorData, statsData]) => {
      setRumors(rumorData.rumors ?? []);
      const byTag = Object.fromEntries((statsData.byTag ?? []).map((t: any) => [t._id, t.count]));
      setStats({ 
        total: statsData.total ?? 0, 
        pendingReview: statsData.pendingReview ?? 0, 
        highRisk: statsData.highRisk ?? 0, 
        verified: byTag["Verified"] ?? 0, 
        false_: byTag["False"] ?? 0, 
        misleading: byTag["Misleading"] ?? 0 
      });
      setLoading(false);
    });
  }, []);

  const handleSave = (id: string, patch: object) => {
    setRumors(prev => prev.map(r => r._id === id ? { ...r, ...patch } : r));
  };

  const filtered = filter ? rumors.filter(r => filter === "pending" ? !r.publicTag : r.publicTag === filter) : rumors;

  return (
    <div style={{ maxWidth: 1440, margin: "0 auto", padding: "40px 60px 100px" }}>
      
      {/* Desktop Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 40 }}>
        <div>
          <div className="mono" style={{ fontSize: 10, color: "var(--gold)", letterSpacing: "0.3em", marginBottom: 12 }}>ADMINISTRATIVE OVERRIDE // CLASSIFIED</div>
          <h2 className="serif" style={{ fontSize: 42, fontWeight: 900, lineHeight: 1 }}>Editorial Dashboard</h2>
        </div>
        <div style={{ textAlign: "right" }}>
          <span className="mono" style={{ fontSize: 11, color: "var(--t4)" }}>SYSTEM STATUS: <span style={{ color: "#22c55e" }}>OPERATIONAL</span></span>
        </div>
      </div>

      <HR amber />

      {/* Stats Dashboard Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 16, margin: "32px 0 48px" }}>
        {[
          { l: "TOTAL REPORTS", v: stats.total, c: "var(--t1)" },
          { l: "PENDING REVIEW", v: stats.pendingReview, c: "var(--gold)" },
          { l: "CRITICAL RISK", v: stats.highRisk, c: "#ef4444" },
          { l: "VERIFIED INTEL", v: stats.verified, c: "#22c55e" },
          { l: "DEBUNKED", v: stats.false_, c: "#ef4444" },
          { l: "MISLEADING", v: stats.misleading, c: "var(--t3)" },
        ].map(s => (
          <div key={s.l} style={{ background: "var(--s1)", border: "1px solid var(--b1)", padding: "24px 16px", borderRadius: 1 }}>
            <div className="mono" style={{ fontSize: 8, color: "var(--t4)", letterSpacing: "0.1em", marginBottom: 8 }}>{s.l}</div>
            <div className="serif" style={{ fontSize: 36, fontWeight: 900, color: s.c }}>{s.v}</div>
          </div>
        ))}
      </div>

      {/* Filter Sidebar + Table Layout */}
      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: 40, alignItems: "start" }}>
        
        {/* Navigation Sidebar */}
        <aside style={{ position: "sticky", top: 100 }}>
          <div className="mono" style={{ fontSize: 9, color: "var(--gold)", marginBottom: 16, letterSpacing: "0.1em" }}>FILTER QUEUE</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <FilterBtn label="ALL DISPATCHES" active={!filter} onClick={() => setFilter("")} count={stats.total} />
            <FilterBtn label="PENDING REVIEW" active={filter === "pending"} onClick={() => setFilter("pending")} count={stats.pendingReview} />
            <HR />
            {ALL_TAGS.map(t => t && (
               <FilterBtn key={t} label={t.toUpperCase()} active={filter === t} onClick={() => setFilter(t)} icon={TAG_META[t as string].icon} />
            ))}
          </div>
        </aside>

        {/* Main Worklist */}
        <main>
          {loading ? (
             <div className="mono" style={{ padding: 100, textAlign: "center", color: "var(--gold)" }}>INITIALIZING SECURE LINK...</div>
          ) : (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "6px 1.5fr 1fr 120px 40px", gap: 20, padding: "0 24px 12px", borderBottom: "1px solid var(--b2)" }}>
                <div />
                <div className="mono" style={{ fontSize: 9, color: "var(--t4)" }}>REPORT IDENTIFIER</div>
                <div className="mono" style={{ fontSize: 9, color: "var(--t4)" }}>AI RISK ASSESSMENT</div>
                <div className="mono" style={{ fontSize: 9, color: "var(--t4)", textAlign: "right" }}>FILED ON</div>
                <div />
              </div>
              <div style={{ marginTop: 16 }}>
                {filtered.map(r => <AdminRow key={r._id} rumor={r} onSave={handleSave} />)}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

// Custom Styled Filter Button
function FilterBtn({ label, active, onClick, count, icon }: any) {
  return (
    <button onClick={onClick} style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "12px 16px", background: active ? "rgba(212,146,10,0.1)" : "transparent",
      color: active ? "var(--gold)" : "var(--t3)", border: "none",
      borderLeft: active ? "2px solid var(--gold)" : "2px solid transparent",
      cursor: "pointer", textAlign: "left", fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
      transition: "all 0.2s"
    }}>
      <span>{icon} {label}</span>
      {count !== undefined && <span style={{ opacity: 0.5 }}>{count}</span>}
    </button>
  );
}