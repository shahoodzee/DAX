import { useState, useMemo, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { sampleAccounts } from "@/data/sampleData";
import { Save, Star } from "lucide-react";
import { useUser } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "@/hooks/use-toast";

interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  phone: string;
  country: string;
  bio: string;
}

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
  cta: '#e63946',
};

const inputStyle: React.CSSProperties = {
  width: '100%', background: DS.s1, border: `1px solid ${DS.ln}`,
  borderRadius: '6px', padding: '10px 12px', color: DS.ink,
  fontSize: '14px', outline: 'none', boxSizing: 'border-box',
  fontFamily: 'inherit',
};

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: '12px', fontWeight: 500,
  color: DS.mu, marginBottom: '6px',
};

type TabKey = 'listings' | 'reviews' | 'activity';

export default function Profile() {
  const user = useUser();
  const [profile, setProfile] = useState<UserProfile>({
    firstName: "", lastName: "", email: "", username: "",
    phone: "", country: "", bio: "",
  });

  useEffect(() => {
    if (!user) return;
    const m = user.user_metadata ?? {};
    setProfile({
      firstName: m.first_name ?? "",
      lastName: m.last_name ?? "",
      email: user.email ?? "",
      username: m.username ?? "",
      phone: m.phone ?? user.phone ?? "",
      country: m.country ?? "",
      bio: m.bio ?? "",
    });
  }, [user]);

  const [isEditing, setIsEditing] = useState(false);
  const [tempProfile, setTempProfile] = useState<UserProfile>(profile);
  const [activeTab, setActiveTab] = useState<TabKey>('listings');

  useEffect(() => {
    if (!isEditing) setTempProfile(profile);
  }, [profile]);

  const stats = useMemo(() => {
    const totalListings = sampleAccounts.length;
    const totalValue = sampleAccounts.reduce((s, a) => s + a.price, 0);
    const averagePrice = Math.round(totalListings ? totalValue / totalListings : 0);
    const featuredCount = sampleAccounts.filter((a) => a.featured).length;
    return { totalListings, averagePrice, featuredCount };
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setTempProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveChanges = async () => {
    const { error } = await supabase.auth.updateUser({
      data: {
        first_name: tempProfile.firstName,
        last_name: tempProfile.lastName,
        username: tempProfile.username,
        phone: tempProfile.phone,
        country: tempProfile.country,
        bio: tempProfile.bio,
        full_name: `${tempProfile.firstName} ${tempProfile.lastName}`.trim(),
      },
    });
    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
      return;
    }
    setProfile(tempProfile);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempProfile(profile);
    setIsEditing(false);
  };

  const displayProfile = isEditing ? tempProfile : profile;
  const displayName = [displayProfile.firstName, displayProfile.lastName].filter(Boolean).join(' ') || displayProfile.username || 'User';
  const tabs: { key: TabKey; label: string }[] = [
    { key: 'listings', label: 'Listings' },
    { key: 'reviews', label: 'Reviews' },
    { key: 'activity', label: 'Activity' },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: DS.s1, color: DS.ink, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Sidebar stats={stats} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <main style={{ padding: '32px', maxWidth: '900px' }}>

          {/* Profile hero */}
          <div style={{
            background: DS.s2, border: `1px solid ${DS.ln}`,
            borderRadius: '8px', padding: '24px', marginBottom: '24px',
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px' }}>
              {/* Avatar */}
              <div style={{
                width: '80px', height: '80px', borderRadius: '50%', flexShrink: 0,
                background: DS.s3, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '32px', fontWeight: 700, color: DS.ink,
                border: `2px solid ${DS.acc}`,
              }}>
                {displayName.charAt(0).toUpperCase()}
              </div>

              {/* Info */}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '20px', fontWeight: 700, color: DS.ink }}>{displayName}</span>
                  <span style={{
                    fontSize: '11px', fontWeight: 500, padding: '3px 8px', borderRadius: '999px',
                    background: DS.accS, color: DS.acc, border: `1px solid ${DS.la}`,
                  }}>Verified</span>
                </div>
                {displayProfile.username && (
                  <div style={{ fontSize: '14px', color: DS.mu, marginBottom: '16px' }}>
                    @{displayProfile.username}
                  </div>
                )}

                {/* Stats row */}
                <div style={{ display: 'flex', gap: '32px', marginBottom: '16px' }}>
                  {[
                    { label: 'Total sales', value: '0' },
                    { label: 'Rating', value: '5.0' },
                    { label: 'Completion', value: '100%' },
                    { label: 'Member since', value: user ? new Date(user.created_at ?? Date.now()).getFullYear().toString() : '—' },
                  ].map((s, i) => (
                    <div key={i}>
                      <div style={{ fontSize: '13px', color: DS.mu, marginBottom: '2px' }}>{s.label}</div>
                      <div style={{ fontSize: '16px', fontWeight: 600, color: DS.ink }}>{s.value}</div>
                    </div>
                  ))}
                </div>

                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    style={{
                      padding: '8px 20px', borderRadius: '6px', fontSize: '14px', fontWeight: 500,
                      background: 'transparent', border: `1px solid ${DS.la}`, color: DS.acc,
                      cursor: 'pointer', fontFamily: 'inherit',
                    }}
                  >
                    Edit profile
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Edit form (shown when editing) */}
          {isEditing && (
            <div style={{
              background: DS.s2, border: `1px solid ${DS.ln}`,
              borderRadius: '8px', padding: '24px', marginBottom: '24px',
            }}>
              <div style={{ fontSize: '15px', fontWeight: 600, color: DS.ink, marginBottom: '20px' }}>
                Edit profile
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                {[
                  { label: 'First name', name: 'firstName', type: 'text' },
                  { label: 'Last name', name: 'lastName', type: 'text' },
                  { label: 'Username', name: 'username', type: 'text' },
                  { label: 'Email', name: 'email', type: 'email' },
                  { label: 'Phone', name: 'phone', type: 'tel' },
                  { label: 'Country', name: 'country', type: 'text' },
                ].map((field) => (
                  <div key={field.name}>
                    <label style={labelStyle}>{field.label}</label>
                    <input
                      type={field.type}
                      name={field.name}
                      value={(displayProfile as any)[field.name]}
                      onChange={handleInputChange}
                      style={inputStyle}
                    />
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={labelStyle}>Bio</label>
                <textarea
                  name="bio"
                  value={displayProfile.bio}
                  onChange={handleInputChange}
                  rows={4}
                  style={{ ...inputStyle, resize: 'vertical' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={handleSaveChanges}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '10px 20px', borderRadius: '6px', fontSize: '14px', fontWeight: 500,
                    background: DS.cta, border: 'none', color: '#fff',
                    cursor: 'pointer', fontFamily: 'inherit',
                  }}
                >
                  <Save style={{ width: '16px', height: '16px' }} />
                  Save changes
                </button>
                <button
                  onClick={handleCancel}
                  style={{
                    padding: '10px 20px', borderRadius: '6px', fontSize: '14px', fontWeight: 500,
                    background: 'transparent', border: `1px solid ${DS.ln}`, color: DS.mu,
                    cursor: 'pointer', fontFamily: 'inherit',
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div style={{ borderBottom: `1px solid ${DS.ln}`, marginBottom: '24px', display: 'flex', gap: '0' }}>
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  padding: '12px 20px', fontSize: '14px', fontWeight: 500,
                  color: activeTab === tab.key ? DS.acc : DS.mu,
                  borderBottom: activeTab === tab.key ? `2px solid ${DS.acc}` : '2px solid transparent',
                  background: 'transparent', border: 'none', borderBottom: activeTab === tab.key ? `2px solid ${DS.acc}` : '2px solid transparent',
                  cursor: 'pointer', fontFamily: 'inherit', marginBottom: '-1px',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {activeTab === 'listings' && (
            <div>
              {sampleAccounts.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                  {sampleAccounts.slice(0, 6).map((account) => (
                    <div key={account.id} style={{
                      background: DS.s2, border: `1px solid ${DS.ln}`,
                      borderRadius: '8px', padding: '16px',
                    }}>
                      <div style={{ fontSize: '13px', color: DS.mu, marginBottom: '6px' }}>
                        {account.game}
                      </div>
                      <div style={{ fontSize: '15px', fontWeight: 600, color: DS.ink, marginBottom: '8px' }}>
                        {account.title}
                      </div>
                      <div style={{ fontSize: '20px', fontWeight: 700, color: DS.ink }}>
                        ${account.price}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '48px 0', color: DS.mu, fontSize: '14px' }}>
                  You haven't listed any accounts yet. Add your first listing to start selling.
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div style={{ textAlign: 'center', padding: '48px 0', color: DS.mu, fontSize: '14px' }}>
              No reviews yet.
            </div>
          )}

          {activeTab === 'activity' && (
            <div style={{ textAlign: 'center', padding: '48px 0', color: DS.mu, fontSize: '14px' }}>
              No recent activity.
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
