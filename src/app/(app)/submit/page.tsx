"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import type { RumorCategory, IRumor } from "@/types";
import { HR, TagPill, CatChip, RiskBar } from "@/components/ui";

const CATEGORIES: RumorCategory[] = [
  "Academic","Housing","Administration","Faculty","Student Life","Sports","Finance","Other",
];

export default function SubmitPage() {
  const { user } = useUser();
  const [form, setForm] = useState({
    title: "", description: "", category: "" as RumorCategory | "",
    location: "", mentionedName: "", isAnonymous: false,
  });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<IRumor | null>(null);
  const [err, setErr] = useState("");

  const set = (k: string, v: string | boolean) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.category) {
      setErr("MANDATORY FIELDS: Title, description, and category are required."); return;
    }
    setErr(""); setLoading(true);
    const res = await fetch("/api/rumors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setErr(data.error ?? "INTEGRITY ERROR: Submission failed."); return; }
    setDone(data.rumor);
  };

  const inp: React.CSSProperties = {
    background: "var(--s2)", 
    border: "1px solid var(--b2)", 
    color: "var(--t1)",
    padding: "16px", 
    fontSize: 16, 
    fontFamily: "'Crimson Pro', Georgia, serif",
    outline: "none", 
    width: "100%", 
    borderRadius: 2, 
    transition: "border-color 0.2s",
  };

  const lab: React.CSSProperties = {
    fontFamily: "'JetBrains Mono', monospace", 
    fontSize: 10, 
    color: "var(--gold)",
    letterSpacing: "0.2em", 
    display: "block", 
    marginBottom: 10,
    fontWeight: 700,
  };

  const focus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    (e.target.style.borderColor = "var(--gold)");
  const blur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    (e.target.style.borderColor = "var(--b2)");

  if (done) return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "100px 40px" }}>
      <div className="fade-up" style={{ background: "var(--s1)", border: "1px solid var(--gold)", padding: "60px", textAlign: "center" }}>
        <div style={{ fontSize: 60, marginBottom: 24 }}>📥</div>
        <h3 className="serif" style={{ fontSize: 36, color: "var(--t1)", marginBottom: 16, fontWeight: 900 }}>Report Transmitted</h3>
        <p className="crimson" style={{ fontSize: 18, color: "var(--t2)", lineHeight: 1.6, marginBottom: 32 }}>
          Your data has been successfully ingested into the dispatch queue for editorial review.
        </p>
        
        <div style={{ maxWidth: 600, margin: "0 auto 40px", background: "var(--s2)", border: "1px solid var(--b1)", padding: 32, textAlign: "left" }}>
          <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
            <CatChip cat={done.category} />
            {/* TypeScript Fix: TagPill handles null internal to the component, 
               passing null here for the "Pending" state 
            */}
            <TagPill tag={null} /> 
          </div>
          <div className="mono" style={{ fontSize: 10, color: "var(--gold)", letterSpacing: "0.2em", marginBottom: 12 }}>PRELIMINARY AI SCAN</div>
          <RiskBar score={done.riskScore} />
          <div className="mono" style={{ fontSize: 10, color: "var(--t4)", marginTop: 12 }}>
            SYSTEM SUGGESTION: {done.aiSuggestedTag} · CONFIDENCE: {Math.round(done.aiConfidence * 100)}%
          </div>
        </div>

        <button
          onClick={() => setDone(null)}
          style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, letterSpacing: "0.15em", background: "var(--gold)", color: "#000", border: "none", padding: "16px 40px", fontWeight: 800, cursor: "pointer" }}
        >
          INITIATE NEW FILING
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "60px 40px 120px" }}>
      <div style={{ marginBottom: 48 }}>
        <div className="mono" style={{ fontSize: 11, color: "var(--gold)", letterSpacing: "0.4em", marginBottom: 12 }}>INTAKE MODULE // DESK 04</div>
        <h2 className="serif" style={{ fontSize: 48, fontWeight: 900, marginBottom: 16 }}>File a Report</h2>
        <HR amber />
        <p className="crimson" style={{ fontSize: 18, color: "var(--t3)", marginTop: 16, lineHeight: 1.6 }}>
          Submit verified information to the dispatch. Reports undergo automated screening before human validation.
        </p>
      </div>

      <form onSubmit={submit} style={{ display: "grid", gap: 32 }}>
        <div>
          <label style={lab}>REPORT HEADLINE (REQUIRED)</label>
          <input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="DIRECT AND FACTUAL..." maxLength={200} style={inp} onFocus={focus} onBlur={blur} />
          <div className="mono" style={{ fontSize: 10, color: "var(--t4)", textAlign: "right", marginTop: 8 }}>LEN: {form.title.length}/200</div>
        </div>

        <div>
          <label style={lab}>DETAILED ACCOUNT (REQUIRED)</label>
          <textarea
            value={form.description} onChange={(e) => set("description", e.target.value)}
            rows={8} maxLength={2000} placeholder="SPECIFY WHO, WHAT, WHERE, AND WHEN. AVOID SPECULATION..."
            style={{ ...inp, resize: "vertical", lineHeight: 1.6 }}
            onFocus={focus} onBlur={blur}
          />
          <div className="mono" style={{ fontSize: 10, color: "var(--t4)", textAlign: "right", marginTop: 8 }}>LEN: {form.description.length}/2000</div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          <div>
            <label style={lab}>INTEL CATEGORY</label>
            <select value={form.category} onChange={(e) => set("category", e.target.value)} style={{ ...inp, cursor: "pointer" }} onFocus={focus} onBlur={blur}>
              <option value="">SELECT CLASSIFICATION...</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c.toUpperCase()}</option>)}
            </select>
          </div>
          <div>
            <label style={lab}>GEOGRAPHIC DATA</label>
            <input value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="BUILDING / DORM / AREA..." style={inp} onFocus={focus} onBlur={blur} />
          </div>
        </div>

        <div>
          <label style={lab}>MENTIONED SUBJECT</label>
          <input value={form.mentionedName} onChange={(e) => set("mentionedName", e.target.value)} placeholder="NAME OF PRIMARY INDIVIDUAL..." style={inp} onFocus={focus} onBlur={blur} />
          <p className="mono" style={{ fontSize: 9, color: "var(--t4)", marginTop: 10, letterSpacing: "0.05em" }}>
            SUBJECT WILL BE NOTIFIED AND GIVEN THE OPPORTUNITY TO PROVIDE AN OFFICIAL RESPONSE.
          </p>
        </div>

        <label style={{ 
          display: "flex", 
          alignItems: "center", 
          gap: 16, 
          background: "var(--s1)", 
          border: "1px solid var(--b1)", 
          padding: "24px", 
          cursor: "pointer", 
          borderRadius: 2 
        }}>
          <input 
            type="checkbox" 
            checked={form.isAnonymous} 
            onChange={(e) => set("isAnonymous", e.target.checked)} 
            style={{ width: 24, height: 24, accentColor: "var(--gold)" }} 
          />
          <div>
            <div className="mono" style={{ fontSize: 12, color: "var(--t1)", fontWeight: 700 }}>CLOAK IDENTITY</div>
            <div className="mono" style={{ fontSize: 10, color: "var(--t3)", marginTop: 4 }}>
              YOUR IDENTITY WILL BE HIDDEN FROM THE PUBLIC RECORD. INTERNAL LOGS MAINTAINED FOR ACCOUNTABILITY.
            </div>
          </div>
        </label>

        {err && (
          <div className="mono" style={{ fontSize: 11, color: "#ef9a9a", background: "#1a0808", border: "1px solid #b71c1c", padding: "16px", borderRadius: 2 }}>
            ERROR :: {err}
          </div>
        )}

        <button
          type="submit" disabled={loading}
          style={{ 
            fontFamily: "'JetBrains Mono', monospace", 
            fontSize: 14, 
            letterSpacing: "0.3em", 
            fontWeight: 800, 
            background: "var(--gold)", 
            color: "#000", 
            border: "none", 
            padding: "20px", 
            cursor: loading ? "not-allowed" : "pointer", 
            opacity: loading ? 0.7 : 1,
            boxShadow: "0 10px 20px rgba(0,0,0,0.2)"
          }}
        >
          {loading ? "DATA ANALYSIS IN PROGRESS..." : "AUTHORIZE SUBMISSION →"}
        </button>
      </form>
    </div>
  );
}