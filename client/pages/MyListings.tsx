import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import AccountCard from "@/components/AccountCard";
import Sidebar from "@/components/Sidebar";
import AdvancedFilter, { FilterState } from "@/components/AdvancedFilter";
import { GameAccount } from "@shared/types";
import {
  applyAdvancedFilters,
  getFilterSummary,
  hasActiveFilters,
} from "@/utils/filterUtils";
import { useAuth } from "@/context/AuthContext";
import { fetchMyListings, toGameAccount } from "@/lib/api";
import CreateAccountModal from "@/components/CreateAccountModal";

const S = {
  page: {
    display: "flex" as const,
    minHeight: "100vh",
    background: "#0d1117",
    fontFamily: "'Inter', system-ui, sans-serif",
    color: "#e8edf5",
  },
  main: {
    flex: 1,
    overflowY: "auto" as const,
  },
  card: {
    background: "#141c24",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 8,
  },
};

const STAT_DIVIDER = (
  <div style={{ width: 1, background: "rgba(255,255,255,0.08)", alignSelf: "stretch", margin: "0 20px" }} />
);

export default function MyListings() {
  const { session } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: apiData, isError, error } = useQuery({
    queryKey: ["my-listings", session?.access_token],
    queryFn: () => fetchMyListings(session!.access_token),
    enabled: !!session?.access_token,
  });

  const accounts: GameAccount[] = (apiData?.data?.items ?? []).map(toGameAccount);
  const [displayedAccounts, setDisplayedAccounts] = useState<GameAccount[]>([]);
  const [displayedAccountIds, setDisplayedAccountIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const observerRef = useRef<HTMLDivElement>(null);

  const [filters, setFilters] = useState<FilterState>({
    gameType: "all",
    weaponTypes: [],
    skinTypes: [],
    specificCombinations: [],
    searchTerm: "",
  });

  const INITIAL_ACCOUNTS_COUNT = 10;
  const ACCOUNTS_PER_PAGE = 20;

  const filteredAccounts = applyAdvancedFilters(accounts, filters, searchTerm);

  const sidebarStats = useMemo(() => {
    const totalListings = filteredAccounts.length;
    const totalValue = filteredAccounts.reduce((sum, acc) => sum + acc.price, 0);
    const averagePrice = Math.round(totalListings ? totalValue / totalListings : 0);
    const featuredCount = filteredAccounts.filter((acc) => acc.featured).length;
    return { totalListings, averagePrice, featuredCount };
  }, [filteredAccounts]);

  const statusStats = useMemo(() => {
    const listed = filteredAccounts.filter((a) => a.transactionStatus === "Available").length;
    const pending = filteredAccounts.filter((a) => a.transactionStatus === "Pending").length;
    const sold = filteredAccounts.filter((a) => a.transactionStatus === "Sold").length;
    const totalValue = filteredAccounts.reduce((sum, acc) => sum + acc.price, 0);
    return { listed, pending, sold, totalValue };
  }, [filteredAccounts]);

  const loadMoreAccounts = useCallback(
    (currentPage: number, currentIds: Set<string>, currentFiltered: GameAccount[], isInitial = false) => {
      if (loading || !hasMore) return;
      setLoading(true);
      setTimeout(() => {
        let startIndex, endIndex;
        if (isInitial || isFirstLoad) {
          startIndex = 0;
          endIndex = INITIAL_ACCOUNTS_COUNT;
          setIsFirstLoad(false);
        } else {
          const alreadyLoadedCount = currentIds.size;
          startIndex = alreadyLoadedCount;
          endIndex = startIndex + ACCOUNTS_PER_PAGE;
        }
        const newAccounts = currentFiltered.slice(startIndex, endIndex);
        if (newAccounts.length > 0) {
          const uniqueNewAccounts = newAccounts.filter((a) => !currentIds.has(a.id));
          if (uniqueNewAccounts.length > 0) {
            setDisplayedAccounts((prev) => [...prev, ...uniqueNewAccounts]);
            setDisplayedAccountIds((prev) => {
              const newSet = new Set(prev);
              uniqueNewAccounts.forEach((a) => newSet.add(a.id));
              return newSet;
            });
            setPage((prev) => prev + 1);
          }
        }
        if (endIndex >= currentFiltered.length) setHasMore(false);
        setLoading(false);
      }, 300);
    },
    [loading, hasMore, isFirstLoad],
  );

  useEffect(() => {
    const initial = filteredAccounts.slice(0, INITIAL_ACCOUNTS_COUNT);
    setDisplayedAccounts(initial);
    setDisplayedAccountIds(new Set(initial.map((a) => a.id)));
    setPage(2);
    setHasMore(filteredAccounts.length > INITIAL_ACCOUNTS_COUNT);
    setIsFirstLoad(false);
  }, [searchTerm, filters, accounts]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          loadMoreAccounts(page, displayedAccountIds, filteredAccounts, false);
        }
      },
      { threshold: 0.1 },
    );
    if (observerRef.current) observer.observe(observerRef.current);
    return () => {
      if (observerRef.current) observer.unobserve(observerRef.current);
    };
  }, [loadMoreAccounts, hasMore, loading, page, displayedAccountIds, filteredAccounts]);

  return (
    <div style={S.page}>
      <Sidebar stats={sidebarStats} />
      <div style={S.main}>
        {/* Page header */}
        <div style={{
          padding: "24px 32px",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          background: "#141c24",
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 700, margin: 0 }}>My Listings</h1>
              <p style={{ fontSize: 14, color: "#7889aa", margin: "4px 0 0" }}>Accounts you own and manage</p>
            </div>
            <CreateAccountModal />
          </div>

          {/* Search + filters */}
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ position: "relative", flex: 1, maxWidth: 400 }}>
              <Search size={15} color="#7889aa" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
              <input
                placeholder="Search my accounts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: "100%", padding: "9px 12px 9px 36px",
                  background: "#1a2332", border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 6, color: "#e8edf5", fontSize: 14, outline: "none",
                  fontFamily: "inherit",
                }}
              />
            </div>
            <AdvancedFilter accounts={accounts} onFiltersChange={setFilters} currentFilters={filters} />
          </div>

          {/* Active filter chips */}
          {hasActiveFilters(filters) && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12, alignItems: "center" }}>
              <span style={{ fontSize: 13, color: "#7889aa" }}>Active filters:</span>
              {getFilterSummary(filters).map((summary, i) => (
                <span key={i} style={{
                  fontSize: 12, fontWeight: 500, padding: "3px 8px",
                  borderRadius: 999, background: "#001f24",
                  border: "1px solid rgba(0,229,255,0.4)", color: "#00e5ff",
                }}>{summary}</span>
              ))}
              <button
                onClick={() => setFilters({ gameType: "all", weaponTypes: [], skinTypes: [], specificCombinations: [], searchTerm: "" })}
                style={{ fontSize: 12, color: "#7889aa", background: "none", border: "none", cursor: "pointer", padding: "2px 8px" }}
              >Clear all</button>
            </div>
          )}
        </div>

        {/* Summary strip */}
        <div style={{
          display: "flex", alignItems: "center",
          padding: "16px 32px",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          background: "#141c24",
        }}>
          {[
            { label: "Active", value: statusStats.listed },
            { label: "In Review", value: statusStats.pending },
            { label: "Sold", value: statusStats.sold },
            { label: "Total Value", value: `$${statusStats.totalValue.toLocaleString()}` },
          ].map((item, i) => (
            <div key={item.label} style={{ display: "flex", alignItems: "center" }}>
              {i > 0 && STAT_DIVIDER}
              <div>
                <div style={{ fontSize: 13, color: "#7889aa" }}>{item.label}</div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>{item.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Listings area */}
        <main style={{ padding: 32 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <h2 style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>
              My Game Accounts
              <span style={{ fontSize: 14, fontWeight: 400, color: "#7889aa", marginLeft: 8 }}>
                ({filteredAccounts.length} total, {displayedAccounts.length} loaded)
              </span>
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
            {displayedAccounts.map((account, index) => (
              <AccountCard key={`${account.id}-${index}`} account={account} index={index} isOwner />
            ))}
          </div>

          {loading && (
            <div style={{ display: "flex", justifyContent: "center", padding: "32px 0", alignItems: "center", gap: 12 }}>
              <div style={{
                width: 20, height: 20, border: "2px solid #00e5ff",
                borderTopColor: "transparent", borderRadius: "50%",
                animation: "spin 0.7s linear infinite",
              }} />
              <span style={{ fontSize: 14, color: "#00e5ff" }}>Loading more accounts…</span>
            </div>
          )}

          <div ref={observerRef} style={{ height: 4 }} />

          {!hasMore && displayedAccounts.length > 0 && (
            <div style={{ textAlign: "center", padding: "32px 0" }}>
              <p style={{ color: "#7889aa", fontSize: 14 }}>You've reached the end of the list</p>
            </div>
          )}

          {isError && (
            <div style={{ textAlign: "center", padding: "48px 0" }}>
              <p style={{ color: "#ef4444", fontWeight: 500, margin: 0 }}>Failed to load listings</p>
              <p style={{ color: "#7889aa", fontSize: 13, marginTop: 4 }}>{(error as Error)?.message}</p>
            </div>
          )}

          {!isError && filteredAccounts.length === 0 && (
            <div style={{
              textAlign: "center", padding: "48px 0",
              background: "#141c24", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 8,
            }}>
              <div style={{
                width: 56, height: 56, background: "#1a2332", borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px",
              }}>
                <Search size={24} color="#7889aa" />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 600, margin: "0 0 8px" }}>No accounts found</h3>
              <p style={{ color: "#7889aa", fontSize: 14, margin: 0 }}>
                You haven't listed any accounts yet. Add your first listing to start selling.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
