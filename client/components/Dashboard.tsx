import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import Sidebar from "./Sidebar";
import { GameAccount } from "@shared/types";
import { useAuth } from "@/context/AuthContext";
import { fetchMyListings, toGameAccount } from "@/lib/api";

const D = {
  s1: "#0d1117", s2: "#141c24", s3: "#1a2332",
  ln: "rgba(255,255,255,0.08)",
  ink: "#e8edf5", mu: "#7889aa",
  acc: "#00e5ff", cta: "#e63946",
  ok: "#22c55e", okS: "#0a1f0d",
  warn: "#f59e0b", warnS: "#241a04",
  err: "#ef4444", errS: "#1f0a0a",
};

const card = { background: D.s2, border: `1px solid ${D.ln}`, borderRadius: 8 } as const;

function gameTag(game: string) {
  const map: Record<string, string> = {
    Valorant: "VAL", "CS2": "CS2", "League of Legends": "LOL",
    Fortnite: "FORT", Overwatch: "OW", Steam: "STM",
  };
  return map[game] ?? game.slice(0, 3).toUpperCase();
}

function statusPill(status: GameAccount["transactionStatus"]) {
  if (status === "Available") return { label: "Active", bg: D.okS, color: D.ok };
  if (status === "Pending") return { label: "Review", bg: D.warnS, color: D.warn };
  return { label: status, bg: "rgba(255,255,255,0.05)", color: D.mu };
}

const DUMMY_TXN = [
  { name: "Radiant · 540 wins", game: "Valorant", amount: 320, status: "Complete", date: "Nov 28" },
  { name: "Global Elite · 2,100h", game: "CS2", amount: 180, status: "In escrow", date: "Nov 28" },
  { name: "Diamond II Solo", game: "League of Legends", amount: 65, status: "Complete", date: "Nov 27" },
  { name: "Battle Pass Bundle", game: "Fortnite", amount: 42, status: "Failed", date: "Nov 26" },
  { name: "Support + Healer 60+", game: "Overwatch", amount: 95, status: "Complete", date: "Nov 25" },
];

function txnPill(status: string) {
  if (status === "Complete") return { bg: D.okS, color: D.ok };
  if (status === "In escrow") return { bg: D.warnS, color: D.warn };
  if (status === "Failed") return { bg: D.errS, color: D.err };
  return { bg: "rgba(255,255,255,0.05)", color: D.mu };
}

export default function Dashboard() {
  const { session } = useAuth();

  const { data: apiData } = useQuery({
    queryKey: ["my-listings", session?.access_token],
    queryFn: () => fetchMyListings(session!.access_token),
    enabled: !!session?.access_token,
  });

  const accounts: GameAccount[] = (apiData?.data?.items ?? []).map(toGameAccount);

  const totalValue = accounts.reduce((sum, a) => sum + a.price, 0);
  const activeListings = accounts.filter((a) => a.transactionStatus === "Available").length;
  const avgPrice = accounts.length ? Math.round(totalValue / accounts.length) : 0;
  const featuredCount = accounts.filter((a) => a.featured).length;

  const sidebarStats = { totalListings: activeListings, averagePrice: avgPrice, featuredCount };
  const username = session?.user?.user_metadata?.username ?? session?.user?.email?.split("@")[0] ?? "there";

  const statCards = [
    {
      label: "Total listings", value: activeListings,
      sub: "+14 this week", subColor: D.ok, icon: "↑",
    },
    {
      label: "Revenue", value: `$${totalValue.toLocaleString()}`,
      sub: "+$2,100 this month", subColor: D.ok, icon: "↑",
    },
    {
      label: "Active sales", value: accounts.filter(a => a.transactionStatus === "Pending").length,
      sub: "3 pending review", subColor: D.warn, icon: "⚠",
    },
    {
      label: "Avg price", value: `$${avgPrice}`,
      sub: "Across all games", subColor: D.mu, icon: null,
    },
  ];

  const recentListings = accounts.slice(0, 3);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: D.s1, color: D.ink, fontFamily: "'Inter', system-ui, sans-serif" }}>
      <Sidebar stats={sidebarStats} />

      <main style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        {/* Sticky header */}
        <header style={{
          padding: "16px 32px", borderBottom: `1px solid ${D.ln}`,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: D.s1, position: "sticky", top: 0, zIndex: 10,
        }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>Dashboard</div>
            <div style={{ fontSize: 13, color: D.mu, marginTop: 1 }}>Welcome back, {username}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button style={{
              width: 36, height: 36, borderRadius: 8, background: D.s2,
              border: `1px solid ${D.ln}`, display: "flex", alignItems: "center",
              justifyContent: "center", position: "relative", cursor: "pointer",
            }} aria-label="Notifications">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={D.mu} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              <span style={{
                position: "absolute", top: 7, right: 7, width: 6, height: 6,
                borderRadius: 999, background: D.cta, border: `1.5px solid ${D.s1}`,
              }} />
            </button>
            <Link to="/my-listings" style={{
              padding: "8px 16px", background: D.cta, borderRadius: 6,
              color: "white", fontSize: 13, fontWeight: 500, textDecoration: "none",
              display: "inline-flex", alignItems: "center", gap: 6,
            }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add listing
            </Link>
          </div>
        </header>

        <div style={{ padding: 32, flex: 1 }}>
          {/* Stats row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 16, marginBottom: 32 }}>
            {statCards.map(({ label, value, sub, subColor }) => (
              <div key={label} style={{ ...card, padding: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 500, color: D.mu, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 10 }}>{label}</div>
                <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1 }}>{value}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 8, fontSize: 12, color: subColor }}>{sub}</div>
              </div>
            ))}
          </div>

          {/* Two-column */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 24 }}>

            {/* Recent listings */}
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>Recent listings</div>
                <Link to="/marketplace" style={{ fontSize: 12, color: D.acc, textDecoration: "none" }}>View all</Link>
              </div>

              {recentListings.length === 0 ? (
                <div style={{ ...card, padding: 32, textAlign: "center", fontSize: 13, color: D.mu }}>
                  No listings yet. Add your first listing to start selling.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {recentListings.map((account) => {
                    const pill = statusPill(account.transactionStatus);
                    return (
                      <div key={account.id} style={{ ...card, padding: 14, display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{
                          width: 40, height: 40, borderRadius: 8, background: D.s3,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          flexShrink: 0, fontSize: 10, fontWeight: 700, color: D.acc,
                        }}>
                          {gameTag(account.accountType)}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {account.accountName}
                          </div>
                          <div style={{ fontSize: 11, color: D.mu, marginTop: 2 }}>
                            {account.skins?.length ?? 0} skins · {new Date(account.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.02em" }}>${account.price}</div>
                          <span style={{
                            display: "inline-flex", padding: "2px 7px", borderRadius: 999,
                            background: pill.bg, color: pill.color, fontSize: 10, fontWeight: 500, marginTop: 3,
                          }}>{pill.label}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recent transactions */}
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>Recent transactions</div>
                <a href="#" style={{ fontSize: 12, color: D.acc, textDecoration: "none" }}>View all</a>
              </div>
              <div style={{ ...card, overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: `1px solid ${D.ln}` }}>
                      {["Account", "Amount", "Status", "Date"].map((h, i) => (
                        <th key={h} style={{
                          padding: "10px 16px", fontSize: 11, fontWeight: 500, color: D.mu,
                          letterSpacing: "0.04em", textAlign: i === 1 ? "right" : i === 3 ? "right" : "left",
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {DUMMY_TXN.map((txn, i) => {
                      const pill = txnPill(txn.status);
                      return (
                        <tr key={i} style={{ borderBottom: i < DUMMY_TXN.length - 1 ? `1px solid ${D.ln}` : undefined }}>
                          <td style={{ padding: "11px 16px" }}>
                            <div style={{ fontSize: 13, fontWeight: 500 }}>{txn.name}</div>
                            <div style={{ fontSize: 11, color: D.mu }}>{txn.game}</div>
                          </td>
                          <td style={{ padding: "11px 16px", textAlign: "right", fontSize: 14, fontWeight: 700, letterSpacing: "-0.01em" }}>${txn.amount}</td>
                          <td style={{ padding: "11px 16px" }}>
                            <span style={{ display: "inline-flex", padding: "2px 8px", borderRadius: 999, fontSize: 11, fontWeight: 500, ...pill }}>
                              {txn.status}
                            </span>
                          </td>
                          <td style={{ padding: "11px 16px", textAlign: "right", fontSize: 11, color: D.mu }}>{txn.date}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
