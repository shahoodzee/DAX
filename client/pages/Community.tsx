import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { sampleAccounts, sampleUsers } from "@/data/sampleData";
import { Search, Users } from "lucide-react";

const DS = {
  s1: '#0d1117',
  s2: '#141c24',
  s3: '#1a2332',
  ln: 'rgba(255,255,255,0.08)',
  la: 'rgba(0,229,255,0.40)',
  ink: '#e8edf5',
  mu: '#7889aa',
  acc: '#00e5ff',
  accS: '#001f24',
  gold: '#ffd700',
};

type UserWithCount = (typeof sampleUsers)[number] & { accountCount: number };

export default function Community() {
  const [searchQuery, setSearchQuery] = useState("");
  const [displayedUsers, setDisplayedUsers] = useState<UserWithCount[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const observerRef = useRef<HTMLDivElement>(null);

  const INITIAL_USERS_COUNT = 8;
  const USERS_PER_PAGE = 12;

  const usersWithAccounts = useMemo((): UserWithCount[] => {
    return sampleUsers.map((user) => {
      const userAccounts = sampleAccounts.filter((a) => a.sellerId === user.id);
      return { ...user, accountCount: userAccounts.length };
    });
  }, []);

  const filteredUsers = useMemo(() => {
    return usersWithAccounts.filter(
      (user) =>
        user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.username.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, usersWithAccounts]);

  const stats = useMemo(() => {
    const totalListings = sampleAccounts.length;
    const totalValue = sampleAccounts.reduce((s, a) => s + a.price, 0);
    const averagePrice = Math.round(totalListings ? totalValue / totalListings : 0);
    const featuredCount = sampleAccounts.filter((a) => a.featured).length;
    return { totalListings, averagePrice, featuredCount };
  }, []);

  const loadMoreUsers = useCallback(
    (currentPage: number, currentFiltered: UserWithCount[], isInitial = false) => {
      if (loading || !hasMore) return;
      setLoading(true);
      setTimeout(() => {
        let startIndex: number, endIndex: number;
        if (isInitial || isFirstLoad) {
          startIndex = 0;
          endIndex = INITIAL_USERS_COUNT;
          setIsFirstLoad(false);
        } else {
          startIndex = displayedUsers.length;
          endIndex = startIndex + USERS_PER_PAGE;
        }
        const newUsers = currentFiltered.slice(startIndex, endIndex);
        if (newUsers.length > 0) {
          setDisplayedUsers((prev) => [...prev, ...newUsers]);
          setPage((prev) => prev + 1);
        }
        if (endIndex >= currentFiltered.length) setHasMore(false);
        setLoading(false);
      }, 300);
    },
    [loading, hasMore, isFirstLoad, displayedUsers.length]
  );

  useEffect(() => {
    setDisplayedUsers([]);
    setPage(1);
    setHasMore(true);
    setIsFirstLoad(true);
    setTimeout(() => { loadMoreUsers(1, filteredUsers, true); }, 0);
  }, [searchQuery]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          loadMoreUsers(page, filteredUsers, false);
        }
      },
      { threshold: 0.1 }
    );
    if (observerRef.current) observer.observe(observerRef.current);
    return () => {
      if (observerRef.current) observer.unobserve(observerRef.current);
    };
  }, [loadMoreUsers, hasMore, loading, page, filteredUsers]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: DS.s1, color: DS.ink, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Sidebar stats={stats} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <main style={{ padding: '32px' }}>

          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '-0.02em', margin: 0, color: DS.ink }}>
              Community
            </h1>
            <span style={{ fontSize: '13px', color: DS.mu }}>
              Showing {displayedUsers.length} of {filteredUsers.length} sellers
            </span>
          </div>

          {/* Search */}
          <div style={{ position: 'relative', marginBottom: '20px' }}>
            <Search style={{
              position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)',
              width: '16px', height: '16px', color: DS.mu,
            }} />
            <input
              placeholder="Search sellers by name or username..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%', background: DS.s2, border: `1px solid ${DS.ln}`,
                borderRadius: '6px', padding: '10px 12px 10px 36px', color: DS.ink,
                fontSize: '14px', outline: 'none', boxSizing: 'border-box',
                fontFamily: 'inherit',
              }}
            />
          </div>

          {/* Platform stats strip */}
          <div style={{
            display: 'flex', marginBottom: '28px',
            background: DS.s2, border: `1px solid ${DS.ln}`, borderRadius: '8px', overflow: 'hidden',
          }}>
            {[
              { label: 'Total sellers', value: filteredUsers.length },
              { label: 'Total listings', value: stats.totalListings },
              { label: 'Avg price', value: `$${stats.averagePrice}` },
              { label: 'Featured', value: stats.featuredCount },
            ].map((stat, i) => (
              <div key={i} style={{
                flex: 1, padding: '14px 20px',
                borderRight: i < 3 ? `1px solid ${DS.ln}` : 'none',
              }}>
                <div style={{ fontSize: '13px', color: DS.mu, marginBottom: '4px' }}>{stat.label}</div>
                <div style={{ fontSize: '15px', fontWeight: 600, color: DS.ink }}>{stat.value}</div>
              </div>
            ))}
          </div>

          {/* Users grid */}
          {filteredUsers.length > 0 ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                {displayedUsers.map((user) => {
                  const isTopSeller = user.totalSales >= 10;
                  return (
                    <div key={user.id} style={{
                      background: DS.s2, border: `1px solid ${DS.ln}`,
                      borderRadius: '8px', padding: '20px', textAlign: 'center',
                      cursor: 'pointer',
                    }}>
                      {/* Avatar */}
                      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
                        <div style={{
                          width: '56px', height: '56px', borderRadius: '50%',
                          background: DS.s3, display: 'flex', alignItems: 'center',
                          justifyContent: 'center', fontSize: '22px', fontWeight: 700, color: DS.ink,
                        }}>
                          {user.fullName.charAt(0).toUpperCase()}
                        </div>
                      </div>

                      {/* Name */}
                      <div style={{ fontSize: '15px', fontWeight: 600, color: DS.ink, marginBottom: '4px' }}>
                        {user.fullName}
                      </div>

                      {/* Username */}
                      <div style={{ fontSize: '13px', color: DS.mu, marginBottom: '10px' }}>
                        @{user.username}
                      </div>

                      {/* Badge */}
                      <div style={{ marginBottom: '14px' }}>
                        {isTopSeller ? (
                          <span style={{
                            display: 'inline-block', fontSize: '11px', fontWeight: 500,
                            padding: '3px 8px', borderRadius: '999px',
                            background: '#2a2200', color: DS.gold,
                            border: '1px solid rgba(255,215,0,0.4)',
                          }}>Top Seller</span>
                        ) : (
                          <span style={{
                            display: 'inline-block', fontSize: '11px', fontWeight: 500,
                            padding: '3px 8px', borderRadius: '999px',
                            background: DS.accS, color: DS.acc,
                            border: `1px solid ${DS.la}`,
                          }}>Verified</span>
                        )}
                      </div>

                      {/* Stats row */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                        {[
                          { label: 'Sales', value: user.totalSales },
                          { label: 'Rating', value: user.rating.toFixed(1) },
                          { label: 'Listed', value: user.accountCount },
                        ].map((s, i) => (
                          <div key={i}>
                            <div style={{ fontSize: '11px', color: DS.mu, marginBottom: '2px' }}>{s.label}</div>
                            <div style={{ fontSize: '14px', fontWeight: 600, color: DS.ink }}>{s.value}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {loading && (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '32px 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '20px', height: '20px', borderRadius: '50%',
                      border: `2px solid ${DS.acc}`, borderTopColor: 'transparent',
                    }} />
                    <span style={{ fontSize: '14px', color: DS.acc }}>Loading more sellers...</span>
                  </div>
                </div>
              )}

              <div ref={observerRef} style={{ height: '4px' }} />

              {!hasMore && displayedUsers.length > 0 && (
                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                  <p style={{ fontSize: '13px', color: DS.mu }}>You've reached the end of the sellers list</p>
                </div>
              )}
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '64px 0' }}>
              <div style={{
                width: '56px', height: '56px', borderRadius: '50%',
                background: DS.s2, border: `1px solid ${DS.ln}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
              }}>
                <Users style={{ width: '24px', height: '24px', color: DS.mu }} />
              </div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: DS.ink, marginBottom: '8px' }}>
                No sellers found
              </div>
              <div style={{ fontSize: '14px', color: DS.mu }}>
                No accounts match those filters. Try adjusting your search.
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
