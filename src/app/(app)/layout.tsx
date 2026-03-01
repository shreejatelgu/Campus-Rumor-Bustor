import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Ticker } from "@/components/Ticker";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { userId } =  auth();
  if (!userId) redirect("/sign-in");

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", flexDirection: "column" }}>
      {/* Ticker and Navbar load in parallel, neither blocks the page content */}
      <Suspense fallback={<div style={{ height: 22, background: "var(--gold)" }} />}>
        <Ticker />
      </Suspense>
      <Suspense fallback={<div style={{ height: 77, background: "var(--s1)", borderBottom: "1px solid var(--b1)" }} />}>
        <Navbar />
      </Suspense>
      <main style={{ flex: 1 }}>{children}</main>
      <footer style={{ borderTop: "1px solid var(--b1)", padding: "14px 24px", display: "flex", justifyContent: "space-between" }}>
        <span className="mono" style={{ fontSize: 7, color: "var(--t4)", letterSpacing: "0.08em" }}>
          CAMPUS RUMOR BUSTER · ALL REPORTS FACT-CHECKED BEFORE PUBLICATION
        </span>
        <span className="mono" style={{ fontSize: 7, color: "var(--t4)", letterSpacing: "0.08em" }}>
          TRUTH · ACCOUNTABILITY · CAMPUS
        </span>
      </footer>
    </div>
  );
}