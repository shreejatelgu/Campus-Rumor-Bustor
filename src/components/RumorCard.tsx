"use client";

import { useState } from "react";
import Link from "next/link";
import type { IRumor } from "@/types";
import { TagPill, CatChip, RiskBar, TAG_META, timeAgo } from "./ui";

export function RumorCard({ rumor, delay = 0 }: { rumor: IRumor; delay?: number }) {
  const [hov, setHov] = useState(false);
  const tm = rumor.publicTag ? TAG_META[rumor.publicTag] : null;

  return (
    <Link
      href={`/rumor/${rumor._id}`}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      className="fade-up"
      style={{
        animationDelay: `${delay}ms`,
        display: "flex", // Changed to flex for better desktop control
        flexDirection: "column",
        background: hov ? "var(--s2)" : "var(--s1)",
        // Thicker border for desktop presence
        border: `1px solid ${hov ? "var(--gold)" : "var(--b1)"}`,
        padding: "28px 28px 24px", // Increased padding
        cursor: "pointer",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        transform: hov ? "translateY(-6px)" : "none",
        boxShadow: hov ? "0 20px 50px rgba(0,0,0,0.6)" : "0 4px 12px rgba(0,0,0,0.1)",
        borderRadius: 2,
        position: "relative",
        overflow: "hidden",
        textDecoration: "none",
        height: "100%", // Ensures cards in a grid are equal height
      }}
    >
      {/* Visual Accent - Thicker for desktop */}
      {tm && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: tm.border }} />}

      {/* Header Row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <CatChip cat={rumor.category} />
          <TagPill tag={rumor.publicTag} />
        </div>
        <div className="mono" style={{ 
          fontSize: 12, // Larger heat score
          color: "var(--gold2)", 
          display: "flex", 
          alignItems: "center", 
          gap: 4, 
          background: "rgba(212,146,10,0.1)",
          padding: "4px 8px",
          borderRadius: 2
        }}>
          🔥 {rumor.heatScore}
        </div>
      </div>

      {/* Headline - High impact */}
      <h3 className="serif" style={{ 
        fontSize: 22, // Up from 17px
        fontWeight: 800, 
        lineHeight: 1.2, 
        marginBottom: 12, 
        color: hov ? "var(--gold2)" : "var(--t1)", 
        transition: "color 0.15s" 
      }}>
        {rumor.title}
      </h3>

      {/* Description */}
      <p className="crimson" style={{ 
        fontSize: 15, // Up from 13px
        color: "var(--t2)", 
        lineHeight: 1.7, 
        marginBottom: 20, 
        display: "-webkit-box", 
        WebkitLineClamp: 3, // Allow more text on desktop
        WebkitBoxOrient: "vertical", 
        overflow: "hidden" 
      }}>
        {rumor.description}
      </p>

      {/* Footer pushes to bottom */}
      <div style={{ marginTop: "auto" }}>
        <div style={{ marginBottom: 14 }}>
          <RiskBar score={rumor.riskScore} />
        </div>

        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center",
          paddingTop: 12,
          borderTop: "1px solid var(--b2)" 
        }}>
          <div className="mono" style={{ fontSize: 11, color: "var(--t3)", display: "flex", gap: 16 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>👁 {rumor.views.toLocaleString()}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>🗳 {rumor.pollVotes}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>💬 {rumor.responseCount}</span>
          </div>
          <div className="mono" style={{ fontSize: 10, color: "var(--t4)", textTransform: "uppercase" }}>
            {timeAgo(rumor.createdAt)}
          </div>
        </div>
      </div>
    </Link>
  );
}