import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="auth-page">
      <div className="auth-page__grid" />
      <div className="auth-page__vignette" />

      <div className="auth-page__content fade-up">
        {/* Logo */}
        <div className="auth-page__logo">
          <p className="mono" style={{ fontSize: 8, color: "var(--gold)", letterSpacing: "0.5em", marginBottom: 14 }}>
            CAMPUS TRUTH INITIATIVE
          </p>
          <h1 className="serif" style={{ fontSize: 54, fontWeight: 900, color: "var(--t1)", lineHeight: 0.9, letterSpacing: "-0.03em" }}>
            RUMOR
          </h1>
          <h1 className="serif" style={{ fontSize: 54, fontWeight: 900, color: "var(--gold2)", lineHeight: 0.95, letterSpacing: "-0.03em", marginBottom: 14 }}>
            BUSTER
          </h1>
          <div className="auth-page__rule" />
          <p className="mono" style={{ fontSize: 8, color: "var(--t3)", letterSpacing: "0.25em" }}>
            TRUTH · ACCOUNTABILITY · CAMPUS
          </p>
        </div>

        {/* Clerk SignIn inside our styled card */}
        <div className="auth-page__card">
          <SignIn
            routing="hash"
            afterSignInUrl="/dashboard"
            signUpUrl="/sign-up"
          />
        </div>

        {/* Info strip */}
        <div className="auth-page__info mono">
          🔒 Access restricted to <span style={{ color: "var(--t2)" }}>@college.edu</span> addresses only.
          Admin access via Clerk public metadata: <span style={{ color: "var(--t2)" }}>{"{ \"role\": \"admin\" }"}</span>
        </div>
      </div>

      <style>{`
        .auth-page {
          min-height: 100vh;
          background: var(--bg);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px;
          position: relative;
          overflow: hidden;
        }
        .auth-page__grid {
          position: fixed; inset: 0;
          background-image: linear-gradient(var(--s1) 1px, transparent 1px), linear-gradient(90deg, var(--s1) 1px, transparent 1px);
          background-size: 64px 64px;
          opacity: 0.5;
          pointer-events: none;
        }
        .auth-page__vignette {
          position: fixed; inset: 0;
          background: radial-gradient(ellipse at 50% 50%, transparent 30%, var(--bg) 75%);
          pointer-events: none;
        }
        .auth-page__content {
          width: 100%;
          max-width: 460px;
          position: relative;
          z-index: 1;
        }
        .auth-page__logo { text-align: center; margin-bottom: 32px; }
        .auth-page__rule {
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--gold), transparent);
          max-width: 160px;
          margin: 0 auto 12px;
        }
        .auth-page__card {
          background: var(--s1);
          border: 1px solid var(--b2);
          padding: 28px 28px 20px;
          border-radius: 1px;
        }
        .auth-page__info {
          margin-top: 14px;
          padding: 10px 14px;
          background: var(--s2);
          border: 1px solid var(--b1);
          border-radius: 1px;
          font-size: 8px;
          color: var(--t4);
          letter-spacing: 0.04em;
          line-height: 1.8;
        }
      `}</style>
    </div>
  );
}
