import { GameAccount } from "@shared/types";
import { useNavigate } from "react-router-dom";

const D = {
  s2: "#141c24", s3: "#1a2332",
  ln: "rgba(255,255,255,0.08)", la: "rgba(0,229,255,0.40)",
  ink: "#e8edf5", mu: "#7889aa",
  acc: "#00e5ff", accS: "#001f24",
  gold: "#ffd700", goldS: "#2a2200",
  cta: "#e63946",
};

const GAME_LABELS: Record<string, string> = {
  LeagueOfLegends: "League of Legends",
};

interface AccountCardProps {
  account: GameAccount;
  index: number;
  isOwner?: boolean;
}

export default function AccountCard({ account, index: _index, isOwner = false }: AccountCardProps) {
  const navigate = useNavigate();
  const isFeatured = account.featured;
  const gameLabel = GAME_LABELS[account.accountType] ?? account.accountType;
  const skinNames = account.skins?.slice(0, 2).map((s) => s.name) ?? [];
  const extraSkins = Math.max(0, (account.numberOfSkins ?? account.skins?.length ?? 0) - skinNames.length);

  return (
    <div
      onClick={() => navigate(`/account/${account.id}`)}
      style={{
        background: D.s2,
        border: `1px solid ${isFeatured ? D.la : D.ln}`,
        borderRadius: 8,
        boxShadow: isFeatured ? "0 0 24px rgba(0,229,255,0.14)" : undefined,
        padding: 16,
        display: "flex",
        flexDirection: "column",
        gap: 11,
        cursor: "pointer",
        fontFamily: "Inter, system-ui, sans-serif",
        color: D.ink,
      }}
    >
      {/* Game tag + featured/verified */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{
          display: "inline-flex", padding: "3px 9px", borderRadius: 999,
          background: D.accS, color: D.acc, fontSize: 11, fontWeight: 500,
        }}>
          {gameLabel}
        </span>
        {isFeatured ? (
          <span style={{
            display: "inline-flex", padding: "3px 9px", borderRadius: 999,
            background: D.goldS, color: D.gold, fontSize: 11, fontWeight: 500,
          }}>Featured</span>
        ) : (
          <span style={{ fontSize: 11, color: D.mu }}>Verified seller</span>
        )}
      </div>

      {/* Title + subtitle */}
      <div>
        <div style={{ fontSize: 15, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {account.accountName}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 12, color: D.mu, marginTop: 4 }}>
          {account.level != null && <span>Level {account.level}</span>}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            background: D.s3, border: `1px solid ${D.ln}`, borderRadius: 999,
            padding: "2px 8px", fontSize: 11, color: D.ink,
          }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" /><circle cx="12" cy="12" r="3" />
            </svg>
            {account.numberOfSkins ?? account.skins?.length ?? 0} skins
          </div>
        </div>
      </div>

      {/* Skin name chips */}
      {skinNames.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {skinNames.map((name) => (
            <span key={name} style={{
              background: D.s3, color: D.mu, fontSize: 11,
              padding: "3px 8px", borderRadius: 4,
            }}>{name}</span>
          ))}
          {extraSkins > 0 && (
            <span style={{ background: D.s3, color: D.mu, fontSize: 11, padding: "3px 8px", borderRadius: 4 }}>
              +{extraSkins}
            </span>
          )}
        </div>
      )}

      {/* Divider */}
      <div style={{ height: 1, background: D.ln }} />

      {/* Price + Buy now */}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>${account.price}</div>
          <div style={{ fontSize: 11, color: D.mu, marginTop: 4 }}>{account.sellerName}</div>
        </div>
        {!isOwner && (
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/account/${account.id}`); }}
            style={{
              padding: "9px 18px", background: D.cta, border: "none",
              borderRadius: 6, color: "white", fontSize: 13, fontWeight: 500,
              cursor: "pointer", fontFamily: "inherit",
            }}
          >
            Buy now
          </button>
        )}
      </div>
    </div>
  );
}
