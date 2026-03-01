"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/dashboard",  label: "DISPATCH"    },
  { href: "/submit",     label: "FILE REPORT" },
  { href: "/hot-topics", label: "HOT TOPICS"  },
];

export function NavTabs({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const tabs = [...TABS, ...(isAdmin ? [{ href: "/admin", label: "ADMIN PANEL" }] : [])];

  return (
    <div style={{ 
      display: "flex", 
      // Allows swiping on mobile, normal row on desktop
      overflowX: "auto",
      msOverflowStyle: "none", // Hide scrollbar for IE/Edge
      scrollbarWidth: "none",  // Hide scrollbar for Firefox
      WebkitOverflowScrolling: "touch" // Smooth momentum scrolling on iOS
    }} className="hide-scrollbar">
      
      {tabs.map((t) => {
        const active = pathname.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} style={{
            fontFamily: "'JetBrains Mono', monospace", 
            fontSize: 10, 
            letterSpacing: "0.15em",
            padding: "12px 24px", // Increased padding for a more "Desktop" feel
            borderRight: "1px solid var(--b1)",
            background: active ? "var(--gold)" : "transparent",
            color: active ? "#000" : "var(--t3)",
            fontWeight: active ? 700 : 400,
            transition: "all 0.2s ease", 
            textDecoration: "none",
            whiteSpace: "nowrap", // Crucial: prevents text from wrapping to 2 lines
            display: "flex",
            alignItems: "center",
          }}>
            {t.label}
          </Link>
        );
      })}

      <style jsx global>{`
        /* Hide scrollbars but keep functionality */
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}