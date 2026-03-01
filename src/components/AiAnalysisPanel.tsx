"use client";

import React from "react";
import type { IRumor, CredibilityVerdict } from "@/types";

// ─── Verdict config ───────────────────────────────────────────
const VERDICT_CONFIG: Record<
  CredibilityVerdict,
  { color: string; bg: string; border: string; icon: string; label: string }
> = {
  "Likely True":     { color: "#22c55e", bg: "rgba(34,197,94,0.08)",   border: "rgba(34,197,94,0.3)",   icon: "✓✓", label: "LIKELY TRUE"     },
  "Possibly True":   { color: "#86efac", bg: "rgba(134,239,172,0.07)", border: "rgba(134,239,172,0.25)", icon: "✓",  label: "POSSIBLY TRUE"   },
  "Unverifiable":    { color: "#9a9388", bg: "rgba(154,147,136,0.08)", border: "rgba(154,147,136,0.25)", icon: "?",  label: "UNVERIFIABLE"    },
  "Possibly False":  { color: "#fbbf24", bg: "rgba(251,191,36,0.07)",  border: "rgba(251,191,36,0.25)",  icon: "✗",  label: "POSSIBLY FALSE"  },
  "Likely False":    { color: "#ef4444", bg: "rgba(239,68,68,0.08)",   border: "rgba(239,68,68,0.3)",    icon: "✗✗", label: "LIKELY FALSE"    },
};

interface Props {
  rumor: IRumor;
}

export function AiAnalysisPanel({ rumor }: Props) {
  const {
    credibilityScore,
    credibilityVerdict,
    riskScore,
    aiConfidence,
    reasoning,
    redFlags,
    supportingFactors,
    recommendedAction,
    aiSuggestedTag,
  } = rumor;

  const hasFullAnalysis = credibilityScore !== undefined && credibilityScore !== null && credibilityVerdict;
  const verdict = hasFullAnalysis ? VERDICT_CONFIG[credibilityVerdict!] : null;

  const riskColor = riskScore >= 70 ? "#ef4444" : riskScore >= 40 ? "#d4920a" : "#22c55e";
  const credColor = !hasFullAnalysis ? "#9a9388"
    : credibilityScore! >= 70 ? "#22c55e"
    : credibilityScore! >= 40 ? "#d4920a"
    : "#ef4444";

  return (
    <div style={{ 
      background: "var(--s1)", 
      border: "1px solid var(--b2)", 
      borderRadius: 1, 
      overflow: "hidden", 
      marginBottom: 24,
      width: "100%",
      maxWidth: "1000px", // Prevents it from getting awkwardly wide on ultra-wide monitors
      marginInline: "auto"
    }}>
      {/* Header */}
      <div style={{ 
        background: "var(--s2)", 
        borderBottom: "1px solid var(--b1)", 
        padding: "12px 16px", 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 8 
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--gold)", animation: "pulse 2s infinite" }} />
          <span className="mono" style={{ fontSize: 9, color: "var(--gold)", letterSpacing: "0.2em" }}>AI ANALYSIS ENGINE</span>
        </div>
        <span className="mono" style={{ fontSize: 9, color: "var(--t4)", letterSpacing: "0.1em" }}>
          CONFIDENCE {Math.round(aiConfidence * 100)}%
        </span>
      </div>

      <div style={{ padding: "16px" }}>
        
        {/* ── Top row: Credibility + Risk (Responsive Grid) ── */}
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", 
          gap: 12, 
          marginBottom: 20 
        }}>
          {/* Credibility score */}
          <div style={{
            background: verdict ? verdict.bg : "var(--s2)",
            border: `1px solid ${verdict ? verdict.border : "var(--b1)"}`,
            borderRadius: 1, padding: "16px", textAlign: "center",
          }}>
            <div className="mono" style={{ fontSize: 8, color: "var(--t3)", letterSpacing: "0.15em", marginBottom: 10 }}>CREDIBILITY SCORE</div>
            <div style={{ position: "relative", width: 70, height: 70, margin: "0 auto 10px" }}>
              <svg viewBox="0 0 80 80" style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}>
                <circle cx="40" cy="40" r="32" fill="none" stroke="var(--b2)" strokeWidth="6" />
                <circle cx="40" cy="40" r="32" fill="none" stroke={credColor} strokeWidth="6" strokeDasharray={`${(hasFullAnalysis ? credibilityScore! : 50) / 100 * 201} 201`} strokeLinecap="round" style={{ transition: "stroke-dasharray 1s ease" }} />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <span className="mono" style={{ fontSize: 16, fontWeight: 700, color: credColor }}>{hasFullAnalysis ? credibilityScore : "—"}</span>
              </div>
            </div>
            {verdict ? (
              <div className="mono" style={{ fontSize: 10, color: verdict.color, fontWeight: 600 }}>{verdict.icon} {verdict.label}</div>
            ) : (
              <div className="mono" style={{ fontSize: 9, color: "var(--t3)" }}>UNANALYZED</div>
            )}
          </div>

          {/* Risk score */}
          <div style={{ background: "var(--s2)", border: "1px solid var(--b1)", borderRadius: 1, padding: "16px", textAlign: "center" }}>
            <div className="mono" style={{ fontSize: 8, color: "var(--t3)", letterSpacing: "0.15em", marginBottom: 10 }}>HARM RISK SCORE</div>
            <div style={{ position: "relative", width: 70, height: 70, margin: "0 auto 10px" }}>
              <svg viewBox="0 0 80 80" style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}>
                <circle cx="40" cy="40" r="32" fill="none" stroke="var(--b2)" strokeWidth="6" />
                <circle cx="40" cy="40" r="32" fill="none" stroke={riskColor} strokeWidth="6" strokeDasharray={`${riskScore / 100 * 201} 201`} strokeLinecap="round" style={{ transition: "stroke-dasharray 1s ease" }} />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <span className="mono" style={{ fontSize: 16, fontWeight: 700, color: riskColor }}>{riskScore}</span>
              </div>
            </div>
            <div className="mono" style={{ fontSize: 10, color: riskColor, fontWeight: 600 }}>
              {riskScore >= 70 ? "⚠ HIGH RISK" : riskScore >= 40 ? "~ MODERATE" : "✓ LOW RISK"}
            </div>
          </div>
        </div>

        {/* ── Progress Bars ── */}
        <div style={{ marginBottom: 20 }}>
          {[
            { label: "CREDIBILITY", value: hasFullAnalysis ? credibilityScore! : null, color: credColor },
            { label: "HARM RISK",   value: riskScore,  color: riskColor },
            { label: "CONFIDENCE",  value: Math.round(aiConfidence * 100), color: "var(--gold)" },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span className="mono" style={{ fontSize: 8, color: "var(--t3)" }}>{label}</span>
                <span className="mono" style={{ fontSize: 8, color, fontWeight: 600 }}>{value ?? 0}%</span>
              </div>
              <div style={{ height: 4, background: "var(--b1)", borderRadius: 2, overflow: "hidden" }}>
                <div style={{ width: `${value ?? 0}%`, height: "100%", background: color, transition: "width 1s ease" }} />
              </div>
            </div>
          ))}
        </div>

        {/* ── AI Suggested Tag ── */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, padding: "10px", background: "var(--s2)", border: "1px solid var(--b1)" }}>
          <span className="mono" style={{ fontSize: 8, color: "var(--t3)" }}>AI SUGGESTED TAG</span>
          <div style={{ flex: 1, height: 1, background: "var(--b1)" }} />
          <span className="mono" style={{ fontSize: 9, color: "var(--gold)", fontWeight: 600 }}>{aiSuggestedTag ?? "PENDING"}</span>
        </div>

        {/* ── Reasoning ── */}
        {reasoning && (
          <div style={{ marginBottom: 20 }}>
            <div className="mono" style={{ fontSize: 8, color: "var(--t3)", marginBottom: 8 }}>AI REASONING</div>
            <p className="crimson" style={{ fontSize: 14, color: "var(--t2)", lineHeight: 1.6, fontStyle: "italic", borderLeft: "2px solid var(--gold)", paddingLeft: 12, margin: 0 }}>
              "{reasoning}"
            </p>
          </div>
        )}

        {/* ── Red flags + Supporting factors (Responsive Grid) ── */}
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
          gap: 20, 
          marginBottom: 20 
        }}>
          {redFlags && redFlags.length > 0 && (
            <div>
              <div className="mono" style={{ fontSize: 8, color: "#ef9a9a", marginBottom: 8 }}>⚠ RED FLAGS</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {redFlags.map((f, i) => (
                  <div key={i} style={{ display: "flex", gap: 8 }}>
                    <span style={{ color: "#ef4444", fontSize: 10 }}>✗</span>
                    <span className="mono" style={{ fontSize: 9, color: "var(--t2)", lineHeight: 1.4 }}>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {supportingFactors && supportingFactors.length > 0 && (
            <div>
              <div className="mono" style={{ fontSize: 8, color: "#86efac", marginBottom: 8 }}>✓ SUPPORTING</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {supportingFactors.map((f, i) => (
                  <div key={i} style={{ display: "flex", gap: 8 }}>
                    <span style={{ color: "#22c55e", fontSize: 10 }}>✓</span>
                    <span className="mono" style={{ fontSize: 9, color: "var(--t2)", lineHeight: 1.4 }}>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Recommendation ── */}
        {recommendedAction && (
          <div style={{ padding: "12px", background: "rgba(212,146,10,0.06)", border: "1px solid rgba(212,146,10,0.2)" }}>
            <div className="mono" style={{ fontSize: 8, color: "var(--gold)", marginBottom: 6 }}>EDITORIAL RECOMMENDATION</div>
            <p className="mono" style={{ fontSize: 9, color: "var(--t2)", lineHeight: 1.5, margin: 0 }}>{recommendedAction}</p>
          </div>
        )}
      </div>
    </div>
  );
}