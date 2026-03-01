"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import type { IRumor, IResponse, PollVoteValue } from "@/types";
import { TagPill, CatChip, HR, TAG_META, timeAgo } from "@/components/ui";
import { AiAnalysisPanel } from "@/components/AiAnalysisPanel";

interface Props { rumor: IRumor; responses: IResponse[] }

export function RumorDetailClient({ rumor, responses: initResponses }: Props) {
  const router = useRouter();
  const { user } = useUser();
  const [responses, setResponses] = useState<IResponse[]>(initResponses);
  const [myVote, setMyVote] = useState<PollVoteValue | null>(null);
  const [pollResults, setPollResults] = useState<Record<PollVoteValue, number>>({ true: 0, false: 0, unsure: 0 });
  const [pollTotal, setPollTotal] = useState(0);
  const [resp, setResp] = useState("");
  const [respLoading, setRespLoading] = useState(false);
  const [err, setErr] = useState("");

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1100);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const canPoll = rumor.publicTag && rumor.publicTag !== "Under Investigation" && rumor.publicTag !== "Removed";

  useEffect(() => {
    if (!canPoll) return;
    fetch(`/api/polls/${rumor._id}/results`).then(r => r.json()).then(data => {
      const map: Record<PollVoteValue, number> = { true: 0, false: 0, unsure: 0 };
      let total = 0;
      (data.results ?? []).forEach((r: { _id: PollVoteValue; count: number }) => { map[r._id] = r.count; total += r.count; });
      setPollResults(map); setPollTotal(total);
    });
    fetch(`/api/polls/${rumor._id}/my-vote`).then(r => r.json()).then(data => { if (data.vote) setMyVote(data.vote); });
  }, [rumor._id, canPoll]);

  const castVote = async (v: PollVoteValue) => {
    if (myVote) return;
    const res = await fetch(`/api/polls/${rumor._id}/vote`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ vote: v }) });
    if (res.ok) {
      setMyVote(v);
      setPollResults(p => ({ ...p, [v]: p[v] + 1 }));
      setPollTotal(t => t + 1);
    }
  };

  const pct = (k: PollVoteValue) => pollTotal > 0 ? Math.round((pollResults[k] / pollTotal) * 100) : 0;
  const inp: React.CSSProperties = { background: "var(--s2)", border: "1px solid var(--b2)", color: "var(--t1)", padding: "11px 14px", fontSize: 16, fontFamily: "'Crimson Pro',serif", outline: "none", width: "100%", borderRadius: 1 };

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "var(--s1)" }}>
      
      <div style={{ 
        maxWidth: "1525px", 
        margin: "0 auto", 
        padding: isMobile ? "0 16px" : "0 24px" 
      }}>
        
        {/* Breadcrumb */}
        <div style={{ padding: "24px 0 10px" }}>
          <button onClick={() => router.back()} style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: "var(--t3)", background: "transparent", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
            ← BACK TO DISPATCH
          </button>
        </div>

        {/* ── Main Dashboard Grid ── */}
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: isMobile ? "1fr" : "1fr 500px", 
          gap: isMobile ? "24px" : "60px", 
          alignItems: "start"
        }}>
          
          {/* LEFT COLUMN: Main Article Flow */}
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
              <CatChip cat={rumor.category} /><TagPill tag={rumor.publicTag} />
              {rumor.location && <span className="mono" style={{ fontSize: 10, color: "var(--t3)" }}>📍 {rumor.location}</span>}
            </div>

            <h1 className="serif" style={{ 
                fontSize: isMobile ? "32px" : "52px", 
                fontWeight: 900, 
                lineHeight: 1.1, 
                color: "var(--t1)", 
                marginBottom: 20 
            }}>
              {rumor.title}
            </h1>

            <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 30 }}>
              <span className="crimson" style={{ fontSize: 14, color: "var(--t3)" }}>By Reporter</span>
              <span style={{ color: "var(--b3)" }}>·</span>
              <span className="mono" style={{ fontSize: 10, color: "var(--t3)" }}>{timeAgo(rumor.createdAt)}</span>
              {rumor.mentionedName && (
                <><span style={{ color: "var(--b3)" }}>·</span>
                <span className="mono" style={{ fontSize: 10, color: "var(--gold)" }}>Mentions: {rumor.mentionedName}</span></>
              )}
            </div>

            <HR amber />

            {/* Description */}
            <p className="crimson" style={{ fontSize: "20px", lineHeight: 1.8, color: "var(--t2)", marginTop: "40px", marginBottom: "40px" }}>
              {rumor.description}
            </p>

            {/* ── Community Poll: Positioned after description ── */}
            {canPoll && (
              <div style={{ 
                background: "var(--s2)", 
                border: "1px solid var(--b1)", 
                padding: "24px", 
                marginBottom: "60px" 
              }}>
                  <div className="mono" style={{ fontSize: 9, color: "var(--gold)", marginBottom: 20, letterSpacing: "0.1em" }}>COMMUNITY_VERDICT_POLL</div>
                  
                  {myVote ? (
                    <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 20 }}>
                      {["true", "false"].map((k) => (
                         <div key={k} style={{ fontSize: 11 }} className="mono">
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                              <span style={{ color: k === 'true' ? '#22c55e' : '#ef4444' }}>{k.toUpperCase()}</span>
                              <span style={{ color: "var(--t1)" }}>{pct(k as PollVoteValue)}%</span>
                            </div>
                            <div style={{ height: 1, background: 'var(--b2)' }}>
                              <div style={{ height: '100%', background: k === 'true' ? '#22c55e' : '#ef4444', width: `${pct(k as PollVoteValue)}%` }} />
                            </div>
                         </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ display: "flex", gap: 12, flexDirection: isMobile ? "column" : "row" }}>
                        <button onClick={() => castVote("true")} style={{ flex: 1, background: "transparent", color: "#22c55e", border: "1px solid #22c55e", padding: "16px", fontSize: 10, cursor: 'pointer', transition: "0.2s" }} className="mono hover-green">✓ BELIEVABLE</button>
                        <button onClick={() => castVote("false")} style={{ flex: 1, background: "transparent", color: "#ef4444", border: "1px solid #ef4444", padding: "16px", fontSize: 10, cursor: 'pointer', transition: "0.2s" }} className="mono hover-red">✗ NOT BELIEVABLE</button>
                    </div>
                  )}
              </div>
            )}

            {/* Public Records Section */}
            <div style={{ display: "flex", alignItems: "center", gap: 15, marginBottom: 24 }}>
              <div className="mono" style={{ fontSize: 10, color: "var(--gold)", letterSpacing: "0.2em" }}>PUBLIC_RECORD ({responses.length})</div>
              <div style={{ flex: 1, height: 1, background: "var(--b1)" }} />
            </div>

            <div style={{ marginBottom: 40, background: "var(--s2)", padding: 24, border: "1px solid var(--b2)" }}>
               <textarea value={resp} onChange={(e) => setResp(e.target.value)} rows={4} placeholder="Contribute to the record..." style={{ ...inp, marginBottom: 16 }} />
               <div style={{ display: "flex", justifyContent: "right" }}>
                 <button style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, background: "var(--gold)", color: "#000", border: "none", padding: "12px 32px", cursor: "pointer", fontWeight: 700 }}>
                   POST RESPONSE →
                 </button>
               </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {responses.map((r) => (
                <div key={r._id} style={{ background: "var(--s1)", border: `1px solid var(--b1)`, padding: "20px" }}>
                  <p className="crimson" style={{ fontSize: 16, color: "var(--t1)", lineHeight: 1.6, marginBottom: 10 }}>{r.responseText}</p>
                  <span className="mono" style={{ fontSize: 10, color: "var(--t4)" }}>{r.responderName} // {timeAgo(r.createdAt)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN: Analysis & Quick Stats */}
          <aside style={{ position: "sticky", top: "24px", display: "flex", flexDirection: "column", gap: "24px" }}>
             
             {/* AI Panel */}
             <AiAnalysisPanel rumor={rumor} />

             {/* Engagement Stats */}
             <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                {[["👁", rumor.views, "VIEWS"], ["🗳", rumor.pollVotes, "VOTES"], ["💬", rumor.responseCount, "RESPS"], ["🔥", rumor.heatScore, "HEAT"]].map(([ic, v, lb]) => (
                    <div key={lb.toString()} style={{ background: "var(--s2)", border: "1px solid var(--b1)", padding: "16px", textAlign: "center" }}>
                      <div className="mono" style={{ fontSize: 16, color: "var(--gold)" }}>{ic} {v}</div>
                      <div className="mono" style={{ fontSize: 8, color: "var(--t4)" }}>{lb}</div>
                    </div>
                ))}
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}