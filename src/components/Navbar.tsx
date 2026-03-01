import { auth, currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { NavTabs } from "./NavTabs";
import { UserButton } from "@clerk/nextjs";

export async function Navbar() {
  // Parallel fetch for speed
  const [{ userId }, user] = await Promise.all([
    auth(),
    currentUser(),
  ]);

  if (!userId) return null;

  const isAdmin = user?.publicMetadata?.role === "admin";
  const name = user?.firstName
    ? `${user.firstName} ${user.lastName ?? ""}`.trim()
    : user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] ?? "Reporter";

  return (
    <header style={{ 
      background: "var(--s1)", 
      borderBottom: "1px solid var(--b1)", 
      position: "sticky", 
      top: 0, 
      zIndex: 200,
      width: "100%" 
    }}>
      {/* Desktop Optimized Container */}
      <div style={{ maxWidth: 1540, margin: "0 auto", padding: "0 40px" }} className="nav-container">

        <div style={{ 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "space-between", 
          padding: "20px 0 16px" 
        }}>
          
          {/* Logo Section */}
          <Link href="/dashboard" style={{ textDecoration: "none" }}>
            <p className="mono desktop-only" style={{ 
              fontSize: 10, 
              color: "var(--gold)", 
              letterSpacing: "0.5em", 
              marginBottom: 4 
            }}>
              CAMPUS TRUTH INITIATIVE · EST. 2024
            </p>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
              <span className="serif logo-text" style={{ fontWeight: 900, color: "var(--t1)", letterSpacing: "-0.02em" }}>RUMOR</span>
              <span className="serif logo-text" style={{ fontWeight: 900, color: "var(--gold2)", letterSpacing: "-0.02em" }}>BUSTER</span>
            </div>
          </Link>

          {/* User Profile Section */}
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ textAlign: "right" }} className="desktop-only">
              <p className="mono" style={{ 
                fontSize: 9, 
                color: isAdmin ? "var(--gold)" : "var(--t4)", 
                letterSpacing: "0.15em" 
              }}>
                {isAdmin ? "SYSTEM ADMINISTRATOR" : "AUTHORIZED REPORTER"}
              </p>
              <p className="crimson" style={{ fontSize: 15, color: "var(--t2)", marginTop: 2 }}>{name}</p>
            </div>
            
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <UserButton
                  afterSignOutUrl="/sign-in"
                  appearance={{ 
                    elements: { 
                      avatarBox: { width: 38, height: 38, borderRadius: 1, border: "1px solid var(--b2)" } 
                    } 
                  }}
                />
            </div>
          </div>
        </div>

        {/* Elegant divider */}
        <div style={{ height: 2, background: "linear-gradient(90deg, var(--gold), var(--gold2) 30%, transparent)" }} />

        {/* Navigation Tabs */}
        <div style={{ padding: "4px 0" }}>
          <NavTabs isAdmin={isAdmin} />
        </div>
      </div>

      {/* Injecting global CSS via a standard style tag. 
         This is safe in Server Components and fixes your "client-only" error.
      */}
      <style dangerouslySetInnerHTML={{ __html: `
        .logo-text { font-size: 36px; }
        
        @media (max-width: 768px) {
          .nav-container { padding: 0 16px !important; }
          .desktop-only { display: none !important; }
          .logo-text { font-size: 24px !important; }
        }
      `}} />
    </header>
  );
}