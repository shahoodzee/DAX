import Sidebar from "@/components/Sidebar";
import AccountCard from "@/components/AccountCard";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchGameAccounts, toGameAccount } from "@/lib/api";
import type { GameAccount } from "@shared/types";
import { Loader2, Filter } from "lucide-react";

const D = {
  bg: "#0d1117", s2: "#141c24", s3: "#1a2332",
  ln: "rgba(255,255,255,0.08)", la: "rgba(0,229,255,0.40)",
  ink: "#e8edf5", mu: "#7889aa",
  acc: "#00e5ff", accS: "#001f24",
  cta: "#e63946",
};

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "9px 12px",
  background: D.s2, border: `1px solid ${D.ln}`, borderRadius: 6,
  color: D.ink, fontSize: 14, fontFamily: "inherit", outline: "none",
  boxSizing: "border-box",
};

const selectStyle: React.CSSProperties = {
  width: "100%", padding: "7px 10px",
  background: D.s2, border: `1px solid ${D.ln}`, borderRadius: 6,
  color: D.ink, fontSize: 13, fontFamily: "inherit", outline: "none",
  cursor: "pointer",
};

type SortKey = "price-asc" | "price-desc" | "newest" | "featured";

const RANK_OPTIONS = ["Any rank", "Iron — Gold", "Plat — Ascendant", "Immortal — Radiant"];
const SKIN_OPTIONS = ["Any", "10+ skins", "50+ skins", "100+ skins"];
const SORT_OPTIONS: { label: string; value: SortKey }[] = [
  { label: "Price: low to high", value: "price-asc" },
  { label: "Price: high to low", value: "price-desc" },
  { label: "Newest first", value: "newest" },
  { label: "Featured first", value: "featured" },
];

const GAME_TYPES = [
  { label: "All games", value: null },
  { label: "Valorant", value: "Valorant" },
  { label: "CS2", value: "CS2" },
  { label: "Fortnite", value: "Fortnite" },
  { label: "Steam", value: "Steam" },
  { label: "League of Legends", value: "LeagueOfLegends" },
  { label: "Overwatch", value: "Overwatch" },
];

function skinCountMin(option: string): number {
  if (option === "10+ skins") return 10;
  if (option === "50+ skins") return 50;
  if (option === "100+ skins") return 100;
  return 0;
}

export default function Marketplace() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGame, setSelectedGame] = useState<string | null>(null);
  const [sort, setSort] = useState<SortKey>("price-asc");

  // Sidebar filter state (draft + applied)
  const [draftMin, setDraftMin] = useState("$0");
  const [draftMax, setDraftMax] = useState("$500");
  const [draftRank, setDraftRank] = useState("Any rank");
  const [draftSkins, setDraftSkins] = useState("Any");
  const [appliedMin, setAppliedMin] = useState(0);
  const [appliedMax, setAppliedMax] = useState(500);
  const [appliedRank, setAppliedRank] = useState("Any rank");
  const [appliedSkins, setAppliedSkins] = useState("Any");

  function applyFilters() {
    const min = parseInt(draftMin.replace(/\D/g, "")) || 0;
    const max = parseInt(draftMax.replace(/\D/g, "")) || 9999;
    setAppliedMin(min);
    setAppliedMax(max);
    setAppliedRank(draftRank);
    setAppliedSkins(draftSkins);
  }

  const { data, isLoading, isError } = useQuery({
    queryKey: ["gameAccounts", searchQuery, selectedGame],
    queryFn: () =>
      fetchGameAccounts({
        searchTerm: searchQuery || undefined,
        accountType: selectedGame || undefined,
        transactionStatus: "Available",
      }),
  });

  const allAccounts = useMemo(
    () => (data?.data?.items ?? []).map(toGameAccount),
    [data],
  );
  const totalCount = data?.data?.totalCount ?? 0;

  const accounts = useMemo(() => {
    let list: GameAccount[] = allAccounts;

    // Price filter
    list = list.filter((a) => a.price >= appliedMin && a.price <= appliedMax);

    // Rank filter
    if (appliedRank !== "Any rank") {
      list = list.filter((a) => {
        if (!a.rank) return false;
        if (appliedRank === "Iron — Gold") return /iron|bronze|silver|gold/i.test(a.rank);
        if (appliedRank === "Plat — Ascendant") return /plat|diamond|ascendant/i.test(a.rank);
        if (appliedRank === "Immortal — Radiant") return /immortal|radiant|global|supreme/i.test(a.rank);
        return true;
      });
    }

    // Skin count filter
    const minSkins = skinCountMin(appliedSkins);
    if (minSkins > 0) {
      list = list.filter((a) => (a.numberOfSkins ?? a.skins?.length ?? 0) >= minSkins);
    }

    // Sort
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === "newest") list = [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    else if (sort === "featured") list = [...list].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

    return list;
  }, [allAccounts, appliedMin, appliedMax, appliedRank, appliedSkins, sort]);

  const stats = useMemo(() => {
    const totalListings = totalCount;
    const totalValue = accounts.reduce((s, a) => s + a.price, 0);
    const averagePrice = Math.round(totalListings ? totalValue / totalListings : 0);
    const featuredCount = accounts.filter((a) => a.featured).length;
    return { totalListings, averagePrice, featuredCount };
  }, [accounts, totalCount]);

  const chipStyle = (active: boolean): React.CSSProperties => ({
    padding: "6px 14px", borderRadius: 999,
    border: `1px solid ${active ? D.la : D.ln}`,
    background: active ? D.accS : D.s2,
    color: active ? D.acc : D.mu,
    fontSize: 12, fontWeight: 500, cursor: "pointer",
    fontFamily: "Inter, system-ui, sans-serif",
  });

  const filterPanel = (
    <div style={{
      padding: "16px 8px 8px", borderTop: `1px solid ${D.ln}`, flex: 1,
      display: "flex", flexDirection: "column", gap: 0,
    }}>
      <div style={{
        fontSize: 11, fontWeight: 600, color: D.mu,
        letterSpacing: "0.08em", textTransform: "uppercase",
        padding: "0 12px", marginBottom: 12,
      }}>Filters</div>

      {/* Price range */}
      <div style={{ padding: "0 12px", marginBottom: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 8 }}>Price range</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            value={draftMin}
            onChange={(e) => setDraftMin(e.target.value)}
            style={{ flex: 1, padding: "7px 10px", background: D.s2, border: `1px solid ${D.ln}`, borderRadius: 6, color: D.ink, fontSize: 13, fontFamily: "inherit", outline: "none", width: 0 }}
            aria-label="Min price"
          />
          <span style={{ color: D.mu, fontSize: 12 }}>—</span>
          <input
            value={draftMax}
            onChange={(e) => setDraftMax(e.target.value)}
            style={{ flex: 1, padding: "7px 10px", background: D.s2, border: `1px solid ${D.ln}`, borderRadius: 6, color: D.ink, fontSize: 13, fontFamily: "inherit", outline: "none", width: 0 }}
            aria-label="Max price"
          />
        </div>
      </div>

      {/* Rank */}
      <div style={{ padding: "0 12px", marginBottom: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 8 }}>Rank</div>
        <select
          value={draftRank}
          onChange={(e) => setDraftRank(e.target.value)}
          style={selectStyle}
          aria-label="Rank filter"
        >
          {RANK_OPTIONS.map((o) => <option key={o}>{o}</option>)}
        </select>
      </div>

      {/* Skin count */}
      <div style={{ padding: "0 12px", marginBottom: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 8 }}>Skin count</div>
        <select
          value={draftSkins}
          onChange={(e) => setDraftSkins(e.target.value)}
          style={selectStyle}
          aria-label="Skin count filter"
        >
          {SKIN_OPTIONS.map((o) => <option key={o}>{o}</option>)}
        </select>
      </div>

      {/* Apply */}
      <div style={{ padding: "0 12px" }}>
        <button
          onClick={applyFilters}
          style={{
            width: "100%", padding: 9, background: D.accS,
            border: `1px solid ${D.la}`, borderRadius: 6,
            color: D.acc, fontSize: 13, fontWeight: 500,
            cursor: "pointer", fontFamily: "inherit",
          }}
        >
          Apply filters
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: D.bg, color: D.ink, fontFamily: "Inter, system-ui, sans-serif" }}>
      <Sidebar stats={stats} filterPanel={filterPanel} />

      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        {/* Sticky header: search + sort */}
        <header style={{
          padding: "14px 32px", borderBottom: `1px solid ${D.ln}`,
          display: "flex", alignItems: "center", gap: 12,
          background: D.bg, position: "sticky", top: 0, zIndex: 10,
        }}>
          <div style={{ flex: 1, position: "relative" }}>
            <svg style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)" }}
              width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={D.mu} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search by game, rank or seller…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ ...inputStyle, paddingLeft: 36 }}
              aria-label="Search"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            style={{ padding: "9px 12px", background: D.s2, border: `1px solid ${D.ln}`, borderRadius: 6, color: D.ink, fontSize: 13, fontFamily: "inherit", outline: "none", cursor: "pointer" }}
            aria-label="Sort listings"
          >
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </header>

        <div style={{ padding: 32 }}>
          {/* Game type chips + count */}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 0", marginBottom: 24 }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {GAME_TYPES.map((gt) => (
                <button
                  key={gt.label}
                  style={chipStyle(selectedGame === gt.value)}
                  onClick={() => setSelectedGame(gt.value)}
                >
                  {gt.label}
                </button>
              ))}
            </div>
            <span style={{ fontSize: 13, color: D.mu }}>{totalCount} accounts</span>
          </div>

          {/* Loading */}
          {isLoading && (
            <div style={{ textAlign: "center", padding: "48px 0" }}>
              <Loader2 style={{ width: 32, height: 32, color: D.acc, margin: "0 auto 16px", display: "block" }} className="animate-spin" />
              <p style={{ color: D.mu, fontSize: 14 }}>Loading accounts…</p>
            </div>
          )}

          {/* Error */}
          {isError && (
            <div style={{ textAlign: "center", padding: "48px 0" }}>
              <p style={{ color: "#ef4444", marginBottom: 8, fontSize: 14 }}>Failed to load accounts</p>
              <p style={{ color: D.mu, fontSize: 13 }}>Make sure the API server is running</p>
            </div>
          )}

          {/* Grid */}
          {!isLoading && !isError && accounts.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
              {accounts.map((account, index) => (
                <AccountCard key={account.id} account={account} index={index} />
              ))}
            </div>
          )}

          {/* Empty state */}
          {!isLoading && !isError && accounts.length === 0 && (
            <div style={{ textAlign: "center", padding: "48px 0" }}>
              <Filter style={{ width: 48, height: 48, color: D.mu, margin: "0 auto 16px", display: "block" }} />
              <p style={{ color: D.ink, fontSize: 14, marginBottom: 8 }}>No accounts match those filters.</p>
              <p style={{ color: D.mu, fontSize: 13 }}>Try adjusting the filters or search term.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
