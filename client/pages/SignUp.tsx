import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { createUser } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import CountryCodeSelect from "@/components/CountryCodeSelect";

const S = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "16px",
    background: "radial-gradient(ellipse 900px 600px at 40% 50%, rgba(230,57,70,0.04) 0%, transparent 60%), #0d1117",
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
  } as React.CSSProperties,
  wrap: { width: "100%", maxWidth: "440px" } as React.CSSProperties,
  logoRow: { textAlign: "center", marginBottom: "28px" } as React.CSSProperties,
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
  fieldGap: { display: "flex", flexDirection: "column", gap: "14px" } as React.CSSProperties,
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" } as React.CSSProperties,
  phoneGrid: { display: "grid", gridTemplateColumns: "auto 1fr", gap: "8px", alignItems: "start" } as React.CSSProperties,
  label: { display: "block", fontSize: "12px", fontWeight: 500, color: "#7889aa", marginBottom: "6px" } as React.CSSProperties,
  input: {
    width: "100%", padding: "10px 12px", fontSize: "14px", fontFamily: "inherit",
    color: "#e8edf5", background: "#0d1117", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "6px", outline: "none", boxSizing: "border-box",
  } as React.CSSProperties,
  select: {
    width: "100%", padding: "10px 12px", fontSize: "14px", fontFamily: "inherit",
    color: "#e8edf5", background: "#0d1117", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "6px", outline: "none", boxSizing: "border-box",
  } as React.CSSProperties,
  termsRow: { display: "flex", alignItems: "flex-start", gap: "10px" } as React.CSSProperties,
  checkbox: { width: "16px", height: "16px", marginTop: "1px", accentColor: "#00e5ff", flexShrink: 0 } as React.CSSProperties,
  termsText: { fontSize: "12px", color: "#7889aa", lineHeight: "1.5" } as React.CSSProperties,
  termsLink: { color: "#00e5ff", textDecoration: "none" } as React.CSSProperties,
  submitBtn: {
    width: "100%", padding: "11px", background: "#e63946", border: "none",
    borderRadius: "6px", color: "#ffffff", fontSize: "14px", fontWeight: 600,
    cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center",
    justifyContent: "center", gap: "8px",
  } as React.CSSProperties,
  divider: { marginTop: "20px", paddingTop: "20px", borderTop: "1px solid rgba(255,255,255,0.08)", textAlign: "center" } as React.CSSProperties,
  signinText: { fontSize: "13px", color: "#7889aa" } as React.CSSProperties,
  signinLink: { color: "#00e5ff", fontWeight: 500, textDecoration: "none" } as React.CSSProperties,
};

export default function SignUp() {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneCode, setPhoneCode] = useState("+1");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [dob, setDob] = useState("");
  const [country, setCountry] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const onSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast({ title: "Passwords do not match", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const backendRes = await createUser({
        firstName,
        lastName,
        email,
        password,
        dob,
        phoneNumber: phoneNumber ? `${phoneCode} ${phoneNumber}` : undefined,
        userName: username || undefined,
        country: country || undefined,
      });
      if (!backendRes.success) throw new Error(backendRes.message ?? "Registration failed");

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
            username,
            phone: `${phoneCode} ${phoneNumber}`,
            dob,
          },
        },
      });
      if (error) throw error;

      toast({ title: "Account created", description: "Welcome aboard!" });
      navigate("/");
    } catch (err: any) {
      toast({ title: "Sign up failed", description: err.message, variant: "destructive" });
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
          <div style={S.heading}>Create your account</div>
          <div style={S.sub}>Join thousands of buyers and sellers on DAX</div>

          <form onSubmit={onSignUp} style={S.fieldGap}>
            <div style={S.grid2}>
              <div>
                <label htmlFor="firstName" style={S.label}>First name</label>
                <input
                  id="firstName"
                  required
                  placeholder="First name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  style={S.input}
                />
              </div>
              <div>
                <label htmlFor="lastName" style={S.label}>Last name</label>
                <input
                  id="lastName"
                  required
                  placeholder="Last name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  style={S.input}
                />
              </div>
            </div>

            <div>
              <label htmlFor="username" style={S.label}>Username (optional)</label>
              <input
                id="username"
                placeholder="Choose a unique username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={S.input}
              />
            </div>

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
              <label htmlFor="password" style={S.label}>Password</label>
              <input
                id="password"
                type="password"
                required
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={S.input}
              />
            </div>

            <div>
              <label htmlFor="confirm" style={S.label}>Confirm password</label>
              <input
                id="confirm"
                type="password"
                required
                placeholder="Repeat password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                style={S.input}
              />
            </div>

            <div>
              <label htmlFor="country" style={S.label}>Country</label>
              <select
                id="country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                style={S.select}
              >
                <option value="">Select your country</option>
                <option>Pakistan</option>
                <option>United States</option>
                <option>United Kingdom</option>
                <option>Germany</option>
                <option>Australia</option>
                <option>Canada</option>
                <option>India</option>
                <option>Turkey</option>
                <option>Brazil</option>
              </select>
            </div>

            <div style={S.grid2}>
              <div>
                <label htmlFor="dob" style={S.label}>Date of birth</label>
                <input
                  id="dob"
                  type="date"
                  required
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  style={S.input}
                />
              </div>
              <div>
                <label style={S.label}>Phone number</label>
                <div style={S.phoneGrid}>
                  <CountryCodeSelect value={phoneCode} onChange={setPhoneCode} />
                  <input
                    inputMode="tel"
                    placeholder="123456789"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    style={S.input}
                  />
                </div>
              </div>
            </div>

            <div style={S.termsRow}>
              <input type="checkbox" id="terms" required style={S.checkbox} />
              <label htmlFor="terms" style={S.termsText}>
                I agree to the{" "}
                <a href="#" style={S.termsLink}>Terms of Service</a>{" "}
                and{" "}
                <a href="#" style={S.termsLink}>Privacy Policy</a>.
                I confirm I am 18 years or older.
              </label>
            </div>

            <button type="submit" disabled={loading} style={S.submitBtn}>
              {loading ? <Loader2 size={16} className="animate-spin" /> : "Create account"}
            </button>
          </form>

          <div style={S.divider}>
            <span style={S.signinText}>
              Already have an account?{" "}
              <Link to="/login" style={S.signinLink}>Sign in</Link>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
