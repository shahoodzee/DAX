import { useParams, Navigate, Link } from "react-router-dom";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchGameAccount, toGameAccount, fetchCurrentUser, fetchComments, createComment } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { sampleAccounts } from "@/data/sampleData";
import { Input } from "@/components/ui/input";
import { Send, MessageCircle, CheckCircle, ShieldCheck, Clock } from "lucide-react";

const D = {
  bg: "#0d1117",
  surface: "#141c24",
  surface3: "#1a2332",
  line: "rgba(255,255,255,0.08)",
  lineActive: "rgba(0,229,255,0.40)",
  ink: "#e8edf5",
  muted: "#7889aa",
  accent: "#00e5ff",
  accentSoft: "#001f24",
  cta: "#e63946",
  gold: "#ffd700",
  goldSoft: "#2a2200",
  success: "#22c55e",
  successSoft: "#0a1f0d",
  warning: "#f59e0b",
  warningSoft: "#241a04",
};

const gameTypeColors: Record<string, string> = {
  Valorant: "#00e5ff",
  CS2: "#f97316",
  Fortnite: "#a855f7",
  Steam: "#3b82f6",
  LeagueOfLegends: "#60a5fa",
  Overwatch: "#fb923c",
};
const gameTypeLabels: Record<string, string> = { LeagueOfLegends: "League of Legends" };

export default function AccountDetails() {
  const { id } = useParams<{ id: string }>();
  const { session } = useAuth();
  const sampleAccount = sampleAccounts.find((a) => a.id === id);
  const { data, isLoading } = useQuery({
    queryKey: ["gameAccount", id],
    queryFn: () => fetchGameAccount(id!),
    enabled: !!id && !sampleAccount,
    retry: false,
  });
  const { data: meData } = useQuery({
    queryKey: ["currentUser", session?.access_token],
    queryFn: () => fetchCurrentUser(session!.access_token),
    enabled: !!session?.access_token,
  });
  const account = sampleAccount ?? (data?.data ? toGameAccount(data.data) : undefined);
  const isOwner = !!meData?.data && !!account && meData.data.id === Number(account.sellerId);
  const queryClient = useQueryClient();
  const [newComment, setNewComment] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"details" | "comments">("details");

  const accountId = account ? Number(account.id) : 0;
  const { data: commentsData } = useQuery({
    queryKey: ["comments", accountId],
    queryFn: () => fetchComments(accountId),
    enabled: accountId > 0,
  });
  const comments = commentsData?.data?.comments ?? [];

  const submitComment = useMutation({
    mutationFn: (content: string) => createComment(session!.access_token, accountId, content),
    onSuccess: () => {
      setNewComment("");
      queryClient.invalidateQueries({ queryKey: ["comments", accountId] });
    },
  });

  const stats = {
    totalListings: sampleAccounts.length,
    averagePrice: Math.round(
      sampleAccounts.reduce((s, a) => s + a.price, 0) / sampleAccounts.length
    ),
    featuredCount: sampleAccounts.filter((a) => a.featured).length,
  };

  if (!account && isLoading) {
    return (
      <div style={{ minHeight: "100vh", background: D.bg, color: D.muted, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter, system-ui, sans-serif" }}>
        Loading account...
      </div>
    );
  }

  if (!account) {
    return <Navigate to="/marketplace" replace />;
  }

  const gameColor = gameTypeColors[account.accountType] || D.muted;
  const gameLabel = gameTypeLabels[account.accountType] ?? account.accountType;

  const handleCommentSubmit = () => {
    if (newComment.trim() && session?.access_token) {
      submitComment.mutate(newComment.trim());
    }
  };

  const statCards = [
    { label: "Rank", value: account.rank || "N/A" },
    { label: "Account Level", value: account.level || "N/A" },
    { label: "Total Skins", value: account.numberOfSkins },
    { label: "Region", value: "North America" },
  ];

  const verificationColor =
    account.verificationStatus === "Verified" ? D.success :
    account.verificationStatus === "Pending" ? D.warning : "#ef4444";

  const verificationBg =
    account.verificationStatus === "Verified" ? D.successSoft :
    account.verificationStatus === "Pending" ? D.warningSoft : "#1f0a0a";

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: D.bg, color: D.ink, fontFamily: "Inter, system-ui, sans-serif" }}>
      <Sidebar stats={stats} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <main style={{ padding: "32px" }}>

          {/* Breadcrumb */}
          <div style={{ marginBottom: "24px", display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: D.muted }}>
            <Link to="/marketplace" style={{ color: D.muted, textDecoration: "none" }}>Marketplace</Link>
            <span>/</span>
            <span style={{ color: D.ink }}>{account.accountName}</span>
          </div>

          {/* Two-column layout */}
          <div style={{ display: "flex", gap: "24px", alignItems: "flex-start" }}>

            {/* Main column */}
            <div style={{ flex: 1, minWidth: 0 }}>

              {/* Account header */}
              <div style={{ marginBottom: "24px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px", flexWrap: "wrap" }}>
                  <span style={{ padding: "4px 10px", borderRadius: "999px", background: `${gameColor}1a`, border: `1px solid ${gameColor}66`, color: gameColor, fontSize: "12px", fontWeight: 500 }}>
                    {gameLabel}
                  </span>
                  <span style={{ padding: "4px 10px", borderRadius: "999px", background: verificationBg, border: `1px solid ${verificationColor}66`, color: verificationColor, fontSize: "12px", fontWeight: 500 }}>
                    {account.verificationStatus}
                  </span>
                </div>
                <h1 style={{ fontSize: "24px", fontWeight: 700, color: D.ink, margin: "0 0 4px", letterSpacing: "-0.01em" }}>
                  {account.accountName}
                </h1>
                <p style={{ fontSize: "13px", color: D.muted }}>Sold by {account.sellerName}</p>
              </div>

              {/* Stats grid */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "24px" }} className="grid-cols-2 sm:grid-cols-4">
                {statCards.map((s) => (
                  <div key={s.label} style={{ background: D.surface3, border: `1px solid ${D.line}`, borderRadius: "8px", padding: "16px" }}>
                    <p style={{ fontSize: "12px", fontWeight: 500, color: D.muted, marginBottom: "6px" }}>{s.label}</p>
                    <p style={{ fontSize: "20px", fontWeight: 600, color: D.ink, margin: 0 }}>{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Tabs */}
              <div style={{ borderBottom: `1px solid ${D.line}`, marginBottom: "20px", display: "flex", gap: "0" }}>
                {(["details", "comments"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    style={{
                      padding: "10px 20px",
                      background: "none",
                      border: "none",
                      borderBottom: activeTab === tab ? `2px solid ${D.accent}` : "2px solid transparent",
                      color: activeTab === tab ? D.accent : D.muted,
                      fontSize: "14px",
                      fontWeight: activeTab === tab ? 600 : 400,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      marginBottom: "-1px",
                      position: "relative",
                    }}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    {tab === "comments" && comments.length > 0 && (
                      <span style={{ marginLeft: "6px", background: "#e63946", color: "white", borderRadius: "999px", fontSize: "11px", fontWeight: 700, padding: "1px 6px" }}>
                        {comments.length}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Details tab */}
              {activeTab === "details" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {/* Account info */}
                  <div style={{ background: D.surface, border: `1px solid ${D.line}`, borderRadius: "8px", padding: "20px" }}>
                    <h3 style={{ fontSize: "16px", fontWeight: 600, color: D.gold, marginBottom: "16px", marginTop: 0 }}>Account information</h3>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                      {[
                        { label: "Account name", value: account.accountName },
                        { label: "Date listed", value: account.createdAt.toLocaleDateString() },
                        { label: "Seller", value: account.sellerName },
                        { label: "Region", value: "North America" },
                      ].map((row) => (
                        <div key={row.label}>
                          <p style={{ fontSize: "12px", color: D.muted, marginBottom: "4px" }}>{row.label}</p>
                          <p style={{ fontSize: "14px", fontWeight: 600, color: D.ink, margin: 0 }}>{row.value}</p>
                        </div>
                      ))}
                    </div>
                    {account.description && (
                      <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: `1px solid ${D.line}` }}>
                        <p style={{ fontSize: "12px", color: D.muted, marginBottom: "6px" }}>Description</p>
                        <p style={{ fontSize: "14px", color: D.ink, lineHeight: "22px", margin: 0 }}>{account.description}</p>
                      </div>
                    )}
                  </div>

                  {/* Game stats */}
                  <div style={{ background: D.surface, border: `1px solid ${D.line}`, borderRadius: "8px", padding: "20px" }}>
                    <h3 style={{ fontSize: "16px", fontWeight: 600, color: D.gold, marginBottom: "16px", marginTop: 0 }}>Game statistics</h3>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                      {[
                        { label: "Money spent (USD)", value: `$${account.moneySpent}`, color: D.gold },
                        { label: "Game currency spent", value: `${account.gameMoneySpent.toLocaleString()} ${account.gameCurrency}`, color: D.accent },
                        { label: "Total skins", value: String(account.numberOfSkins), color: D.ink },
                        { label: "Account level", value: String(account.level || "N/A"), color: D.ink },
                      ].map((s) => (
                        <div key={s.label} style={{ background: D.surface3, border: `1px solid ${D.line}`, borderRadius: "8px", padding: "14px" }}>
                          <p style={{ fontSize: "12px", color: D.muted, marginBottom: "4px" }}>{s.label}</p>
                          <p style={{ fontSize: "20px", fontWeight: 700, color: s.color, margin: 0 }}>{s.value}</p>
                        </div>
                      ))}
                    </div>

                    {account.skins.length > 0 && (
                      <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: `1px solid ${D.line}` }}>
                        <h4 style={{ fontSize: "14px", fontWeight: 600, color: D.gold, marginBottom: "12px", marginTop: 0 }}>Account skins</h4>
                        <div style={{ maxHeight: "256px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "6px" }}>
                          {account.skins.map((skin) => (
                            <div
                              key={skin.id}
                              style={{ padding: "10px 12px", borderRadius: "6px", background: D.surface3, display: "flex", justifyContent: "space-between", alignItems: "center" }}
                            >
                              <div>
                                <p style={{ fontSize: "14px", fontWeight: 500, color: D.ink, margin: "0 0 2px" }}>{skin.name}</p>
                                <p style={{ fontSize: "12px", color: D.muted, margin: 0 }}>{skin.weaponType} · {skin.skinType}</p>
                              </div>
                              <p style={{ fontSize: "14px", fontWeight: 700, color: D.gold, margin: 0 }}>{skin.price} {skin.currency}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Comments tab */}
              {activeTab === "comments" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {/* Comment input */}
                  <div style={{ background: D.surface, border: `1px solid ${D.line}`, borderRadius: "8px", padding: "16px", display: "flex", gap: "10px" }}>
                    <input
                      placeholder="Write a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") handleCommentSubmit(); }}
                      style={{ flex: 1, background: D.surface3, border: `1px solid ${D.line}`, borderRadius: "6px", padding: "10px 12px", color: D.ink, fontSize: "14px", fontFamily: "inherit", outline: "none" }}
                    />
                    <button
                      onClick={handleCommentSubmit}
                      disabled={!newComment.trim() || submitComment.isPending || !session}
                      style={{ padding: "10px 16px", background: D.cta, border: "none", borderRadius: "6px", color: "white", cursor: "pointer", display: "flex", alignItems: "center", opacity: (!newComment.trim() || !session) ? 0.5 : 1 }}
                    >
                      <Send style={{ width: "16px", height: "16px" }} />
                    </button>
                  </div>

                  {comments.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {comments.map((comment) => (
                        <div key={comment.id} style={{ background: D.surface, border: `1px solid ${D.line}`, borderRadius: "8px", padding: "16px", display: "flex", gap: "12px" }}>
                          <div style={{ width: "40px", height: "40px", borderRadius: "999px", background: "#1a2332", border: `1px solid ${D.line}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <span style={{ fontWeight: 700, fontSize: "14px", color: D.accent }}>{comment.authorName.charAt(0)}</span>
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                              <span style={{ fontWeight: 600, fontSize: "14px", color: D.ink }}>{comment.authorName}</span>
                              <span style={{ fontSize: "12px", color: D.muted }}>{new Date(comment.createdDate).toLocaleDateString()}</span>
                              {comment.isEdited && <span style={{ fontSize: "12px", color: D.muted }}>(edited)</span>}
                            </div>
                            <p style={{ fontSize: "14px", color: D.ink, margin: 0, lineHeight: "22px" }}>{comment.content}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ background: D.surface, border: `1px solid ${D.line}`, borderRadius: "8px", padding: "48px 24px", textAlign: "center" }}>
                      <MessageCircle style={{ width: "32px", height: "32px", color: D.muted, margin: "0 auto 12px", display: "block" }} />
                      <p style={{ color: D.muted, fontSize: "14px", margin: 0 }}>No comments yet. Be the first to comment!</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right sticky sidebar */}
            <div style={{ width: "320px", flexShrink: 0, position: "sticky", top: "24px" }}>

              {/* Price + actions */}
              <div style={{ background: D.surface, border: `1px solid ${D.line}`, borderRadius: "8px", padding: "24px", marginBottom: "16px" }}>
                <div style={{ marginBottom: "20px" }}>
                  <p style={{ fontSize: "12px", color: D.muted, marginBottom: "4px" }}>Selling price</p>
                  <p style={{ fontSize: "32px", fontWeight: 700, color: D.ink, letterSpacing: "-0.02em", margin: 0 }}>${account.price}</p>
                </div>
                {!isOwner && (
                  <button
                    onClick={() => window.open(account.accountLink, "_blank")}
                    style={{ width: "100%", padding: "12px", background: D.cta, border: "none", borderRadius: "6px", color: "white", fontSize: "14px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", marginBottom: "10px" }}
                  >
                    Buy now
                  </button>
                )}
                <button
                  style={{ width: "100%", padding: "12px", background: "transparent", border: `1px solid ${D.lineActive}`, borderRadius: "6px", color: D.accent, fontSize: "14px", fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}
                >
                  Save listing
                </button>

                {/* Trust badges */}
                <div style={{ marginTop: "20px", paddingTop: "20px", borderTop: `1px solid ${D.line}`, display: "flex", flexDirection: "column", gap: "10px" }}>
                  {[
                    "Verified seller account",
                    "Secure escrow payment",
                    "24h delivery guarantee",
                  ].map((badge) => (
                    <div key={badge} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <CheckCircle style={{ width: "16px", height: "16px", color: D.success, flexShrink: 0 }} />
                      <span style={{ fontSize: "13px", color: D.ink }}>{badge}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Seller card */}
              <div style={{ background: D.surface, border: `1px solid ${D.line}`, borderRadius: "8px", padding: "20px" }}>
                <h3 style={{ fontSize: "14px", fontWeight: 600, color: D.gold, marginBottom: "16px", marginTop: 0 }}>Seller information</h3>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                  <div style={{ width: "44px", height: "44px", borderRadius: "999px", background: D.surface3, border: `1px solid ${D.line}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <span style={{ fontWeight: 700, fontSize: "16px", color: D.accent }}>{account.sellerName.charAt(0)}</span>
                  </div>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: "14px", color: D.ink, margin: "0 0 2px" }}>{account.sellerName}</p>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span style={{ width: "7px", height: "7px", borderRadius: "999px", background: D.success, display: "inline-block" }} />
                      <span style={{ fontSize: "12px", color: D.muted }}>Online</span>
                    </div>
                  </div>
                </div>
                <div style={{ marginBottom: "16px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontSize: "12px", color: D.muted }}>Status</span>
                    <span style={{ fontSize: "12px", fontWeight: 500, color: account.transactionStatus === "Available" ? D.success : D.warning }}>
                      {account.transactionStatus}
                    </span>
                  </div>
                </div>
                <button
                  style={{ width: "100%", padding: "10px", background: "transparent", border: `1px solid ${D.lineActive}`, borderRadius: "6px", color: D.accent, fontSize: "14px", fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}
                >
                  Message seller
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
