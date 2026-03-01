"use client";

import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import type { IRumor, CategoryHeat } from "@/types";
import { CatChip, TagPill, HR } from "@/components/ui";
import Link from "next/link";

const CAT_COLORS: Record<string, string> = {
  Academic: "#e8a020", Housing: "#4a90d9", Administration: "#9b6dff",
  Faculty: "#f06292", "Student Life": "#26c87a", Sports: "#ff7043",
  Finance: "#ef5350", Other: "#78909c",
};

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="mono" style={{ background: "var(--s1)", border: "1px solid var(--gold)", padding: "12px 16px", borderRadius: 2, fontSize: 11, boxShadow: "0 10px 20px rgba(0,0,0,0.5)" }}>
      <div style={{ color: "var(--gold)", fontWeight: 800, marginBottom: 6, letterSpacing: "0.1em" }}>{d.category.toUpperCase()}</div>
      <div style={{ color: "var(--t1)" }}>HEAT: {d.heat}</div>
    </div>
  );
};

export default function HotTopicsPage() {
  const [heatData, setHeatData] = useState<CategoryHeat[]>([]);
  const [top5, setTop5] = useState<IRumor[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Handle responsive state
    const handleResize = () => setIsMobile(window.innerWidth < 900);
    handleResize();
    window.addEventListener("resize", handleResize);

    Promise.all([
      fetch("/api/heat/categories").then(r => r.json()),
      fetch("/api/rumors?sort=heat&limit=5").then(r => r.json()),
    ]).then(([heat, rumors]) => {
      setHeatData(heat.categories ?? []);
      setTop5(rumors.rumors ?? []);
      setLoading(false);
    });

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const maxH = heatData.length > 0 ? Math.max(...heatData.map(d => d.heat)) : 1;
  const chartData = heatData.map(d => ({ ...d, name: d.category, value: d.heat }));

  return (
    <div style={{ 
      maxWidth: 1540, 
      margin: "0 auto", 
      padding: isMobile ? "24px 16px 80px" : "48px 40px 100px" 
    }}>
      
      {/* Header Section */}
      <div style={{ marginBottom: isMobile ? 30 : 40 }}>
        <div className="mono" style={{ fontSize: 9, color: "var(--gold)", letterSpacing: "0.3em", marginBottom: 8 }}>
          LIVE FEED // {isMobile ? "TRENDS" : "ALGORITHMIC TREND ANALYSIS"}
        </div>
        <div style={{ 
          display: "flex", 
          flexDirection: isMobile ? "column" : "row",
          justifyContent: "space-between", 
          alignItems: isMobile ? "flex-start" : "flex-end",
          gap: 16
        }}>
          <h2 className="serif" style={{ fontSize: isMobile ? 36 : 48, fontWeight: 900, lineHeight: 1 }}>Hot Topics</h2>
          <div className="mono" style={{ fontSize: 9, color: "var(--t4)", textAlign: isMobile ? "left" : "right", maxWidth: 400, lineHeight: 1.6 }}>
            METRIC: <span style={{ color: "var(--t2)" }}>(V×0.3)+(W×0.4)+(R×0.2)</span><br />
            TEMPORAL DECAY: <span style={{ color: "var(--t2)" }}>72HR EXPONENTIAL</span>
          </div>
        </div>
        <div style={{ marginTop: 24 }}><HR amber /></div>
      </div>

      {loading ? (
        <div className="mono" style={{ fontSize: 12, color: "var(--gold)", letterSpacing: "0.2em" }}>COMPILING...</div>
      ) : (
        <>
          {/* Charts Row - Becomes 1 column on mobile */}
          <div style={{ 
            display: "grid", 
            gridTemplateColumns: isMobile ? "1fr" : "1fr 1.2fr", 
            gap: isMobile ? 16 : 32, 
            marginBottom: isMobile ? 40 : 60 
          }}>
            
            {/* Pie Chart Box */}
            <div style={{ background: "var(--s1)", border: "1px solid var(--b1)", padding: isMobile ? 16 : 32 }}>
              <div className="mono" style={{ fontSize: 9, color: "var(--gold)", marginBottom: 20 }}>CONCENTRATION</div>
              <ResponsiveContainer width="100%" height={isMobile ? 280 : 340}>
                <PieChart>
                  <Pie 
                    data={chartData} dataKey="value" nameKey="name" 
                    cx="50%" cy="50%" 
                    outerRadius={isMobile ? 80 : 110} 
                    innerRadius={isMobile ? 50 : 70} 
                    stroke="none"
                  >
                    {chartData.map((d) => <Cell key={d.category} fill={CAT_COLORS[d.category]} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  {!isMobile && (
                    <Legend 
                      formatter={(v) => <span className="mono" style={{ fontSize: 10, color: "var(--t2)" }}>{v}</span>} 
                      layout="vertical" align="right" verticalAlign="middle"
                    />
                  )}
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Bars List */}
            <div style={{ background: "var(--s1)", border: "1px solid var(--b1)", padding: isMobile ? 20 : 32 }}>
              <div className="mono" style={{ fontSize: 9, color: "var(--gold)", marginBottom: 24 }}>RANKINGS</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {heatData.map((d, i) => (
                  <div key={d.category}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span className="serif" style={{ fontSize: 16, color: "var(--t1)", fontWeight: 700 }}>{d.category}</span>
                      <span className="mono" style={{ fontSize: 14, color: CAT_COLORS[d.category], fontWeight: 800 }}>{d.heat.toFixed(1)}</span>
                    </div>
                    <div style={{ height: 3, background: "var(--b1)" }}>
                      <div style={{ width: `${(d.heat / maxH) * 100}%`, height: "100%", background: CAT_COLORS[d.category] }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top 5 Critical Reports */}
          <div style={{ marginBottom: 24 }}>
            <h3 className="mono" style={{ fontSize: 10, color: "var(--gold)", letterSpacing: "0.2em", marginBottom: 20 }}>TOP REPORTS</h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {top5.map((r, i) => (
                <Link key={r._id} href={`/rumor/${r._id}`} style={{ 
                  background: "var(--s1)", border: "1px solid var(--b1)", 
                  padding: isMobile ? "16px" : "24px 32px", 
                  display: "flex", alignItems: "center", gap: isMobile ? 16 : 32,
                  textDecoration: "none" 
                }}>
                  <div className="serif" style={{ fontSize: isMobile ? 24 : 40, fontWeight: 900, color: "var(--b3)" }}>{i + 1}</div>
                  
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", gap: 6, marginBottom: 4 }}>
                       <CatChip cat={r.category} />
                       {!isMobile && <TagPill tag={r.publicTag} />}
                    </div>
                    <div className="serif" style={{ fontSize: isMobile ? 16 : 20, fontWeight: 800, color: "var(--t1)", lineHeight: 1.3 }}>
                      {r.title}
                    </div>
                  </div>

                  <div style={{ textAlign: "right", minWidth: isMobile ? 50 : 80 }}>
                    <div className="mono" style={{ fontSize: isMobile ? 18 : 28, color: "var(--gold2)", fontWeight: 900 }}>{Math.floor(r.heatScore)}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}