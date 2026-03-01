"use client";

import { useEffect, useRef, useState } from "react";
import { useClerk } from "@clerk/nextjs";
import Image from "next/image";

interface Props { avatarUrl: string | null }

export function LazyUserButton({ avatarUrl }: Props) {
  const [open, setOpen]   = useState(false);
  const [ready, setReady] = useState(false);
  const ref               = useRef<HTMLDivElement>(null);
  const { signOut }       = useClerk();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Mark ready after mount so Image renders with correct context
  useEffect(() => { setReady(true); }, []);

  const avatarStyle: React.CSSProperties = {
    width: 32, height: 32, borderRadius: 1,
    border: "1px solid var(--b2)", objectFit: "cover",
    display: "block", cursor: "pointer", flexShrink: 0,
  };

  return (
    <div ref={ref} style={{ position: "relative", flexShrink: 0 }}>

      {/* Avatar button */}
      <div onClick={() => setOpen((o) => !o)} style={{ cursor: "pointer" }}>
        {ready && avatarUrl ? (
          <Image
            src={avatarUrl} alt="User avatar"
            width={32} height={32} style={avatarStyle}
            priority={false} loading="lazy"
          />
        ) : (
          <div style={{ ...avatarStyle, background: "var(--s3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span className="mono" style={{ fontSize: 9, color: "var(--t2)" }}>U</span>
          </div>
        )}
      </div>

      {/* Dropdown */}
      {open && (
        <div style={{
          position: "absolute", right: 0, top: 40, zIndex: 999,
          background: "var(--s2)", border: "1px solid var(--b2)",
          borderRadius: 1, minWidth: 160, overflow: "hidden",
          boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
        }}>
          <button
            onClick={() => signOut({ redirectUrl: "/sign-in" })}
            style={{
              width: "100%", padding: "11px 16px", textAlign: "left",
              background: "transparent", border: "none", cursor: "pointer",
              fontFamily: "var(--font-jetbrains), monospace",
              fontSize: 9, color: "var(--t2)", letterSpacing: "0.1em",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--s3)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            SIGN OUT
          </button>
        </div>
      )}
    </div>
  );
}