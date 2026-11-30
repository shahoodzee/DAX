import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "@/hooks/use-toast";
import { Loader2, AlertCircle } from "lucide-react";

const S = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "16px",
    background: "radial-gradient(ellipse 900px 600px at 60% 40%, rgba(0,229,255,0.04) 0%, transparent 60%), #0d1117",
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
  } as React.CSSProperties,
  wrap: { width: "100%", maxWidth: "400px" } as React.CSSProperties,
  logoRow: { textAlign: "center", marginBottom: "32px" } as React.CSSProperties,
  logoInner: { display: "inline-flex", alignItems: "center", gap: "10px", marginBottom: "4px" } as React.CSSProperties,
  logoBox: {
    width: "36px", height: "36px", background: "#00e5ff", borderRadius: "8px",
    display: "flex", alignItems: "center", justifyContent: "center",
  } as React.CSSProperties,
  logoLetter: { color: "#0d1117", fontWeight: 900, fontSize: "17px", letterSpacing: "-0.04em" } as React.CSSProperties,
  logoName: { color: "#e8edf5", fontWeight: 800, fontSize: "22px", letterSpacing: "-0.04em" } as React.CSSProperties,
  tagline: { color: "#7889aa", fontSize: "13px", marginTop: "2px" } as React.CSSProperties,
  card: {
    background: "#141c24", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "12px", padding: "28px",
  } as React.CSSProperties,
  heading: { color: "#e8edf5", fontSize: "18px", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: "4px" } as React.CSSProperties,
  sub: { color: "#7889aa", fontSize: "13px", marginBottom: "24px" } as React.CSSProperties,
  fieldGap: { display: "flex", flexDirection: "column", gap: "16px" } as React.CSSProperties,
  label: { display: "block", fontSize: "12px", fontWeight: 500, color: "#7889aa", marginBottom: "6px" } as React.CSSProperties,
  labelRow: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" } as React.CSSProperties,
  input: {
    width: "100%", padding: "10px 12px", fontSize: "14px", fontFamily: "inherit",
    color: "#e8edf5", background: "#0d1117", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "6px", outline: "none", boxSizing: "border-box",
  } as React.CSSProperties,
  forgotLink: { fontSize: "12px", color: "#00e5ff", textDecoration: "none" } as React.CSSProperties,
  errorBanner: {
    display: "flex", alignItems: "center", gap: "8px", padding: "10px 12px",
    background: "#1f0a0a", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "6px",
    color: "#ef4444", fontSize: "12px",
  } as React.CSSProperties,
  submitBtn: {
    width: "100%", padding: "11px", background: "#e63946", border: "none",
    borderRadius: "6px", color: "#ffffff", fontSize: "14px", fontWeight: 600,
    cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center",
    justifyContent: "center", gap: "8px",
  } as React.CSSProperties,
  divider: { margin: "20px 0", paddingTop: "20px", borderTop: "1px solid rgba(255,255,255,0.08)", textAlign: "center" } as React.CSSProperties,
  footer: { textAlign: "center", marginTop: "20px", display: "flex", alignItems: "center", justifyContent: "center", gap: "16px" } as React.CSSProperties,
  footerLink: { fontSize: "12px", color: "#7889aa", textDecoration: "none" } as React.CSSProperties,
  signupText: { fontSize: "13px", color: "#7889aa" } as React.CSSProperties,
  signupLink: { color: "#00e5ff", fontWeight: 500, textDecoration: "none" } as React.CSSProperties,
};

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showErr, setShowErr] = useState(false);

  const onLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setShowErr(false);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      toast({ title: "Welcome back", description: "Signed in successfully" });
      navigate("/dashboard");
    } catch (err: any) {
      setShowErr(true);
      toast({ title: "Sign in failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.page}>
      <div style={S.wrap}>
        <div style={S.logoRow}>
          <div style={S.logoInner}>
            <div style={S.logoBox}>
              <span style={S.logoLetter}>D</span>
            </div>
            <span style={S.logoName}>DAX</span>
          </div>
          <div style={S.tagline}>Game account marketplace</div>
        </div>

        <div style={S.card}>
          <div style={S.heading}>Welcome back</div>
          <div style={S.sub}>Sign in to your account to continue</div>

          <form onSubmit={onLogin} style={S.fieldGap}>
            <div>
              <label htmlFor="email" style={S.label}>Email address</label>
              <input
                id="email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={S.input}
              />
            </div>
            <div>
              <div style={S.labelRow}>
                <label htmlFor="password" style={{ ...S.label, marginBottom: 0 }}>Password</label>
                <a href="#" style={S.forgotLink}>Forgot password?</a>
              </div>
              <input
                id="password"
                type="password"
                required
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={S.input}
              />
            </div>

            {showErr && (
              <div style={S.errorBanner}>
                <AlertCircle size={14} />
                Invalid email or password. Please try again.
              </div>
            )}

            <button type="submit" disabled={loading} style={S.submitBtn}>
              {loading ? <Loader2 size={16} className="animate-spin" /> : "Sign in"}
            </button>
          </form>

          <div style={S.divider}>
            <span style={S.signupText}>
              Don't have an account?{" "}
              <Link to="/sign-up" style={S.signupLink}>Create one</Link>
            </span>
          </div>
        </div>

        <div style={S.footer}>
          <a href="#" style={S.footerLink}>Terms</a>
          <a href="#" style={S.footerLink}>Privacy</a>
          <a href="#" style={S.footerLink}>Support</a>
        </div>
      </div>
    </div>
  );
}
