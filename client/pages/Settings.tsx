import { useState, useMemo } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { sampleAccounts } from "@/data/sampleData";
import { AlertTriangle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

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
  success: '#22c55e',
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

type TabKey = 'account' | 'security' | 'notifications' | 'payment';

export default function Settings() {
  const [isAccountDeactivated, setIsAccountDeactivated] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('account');

  // Notification toggles
  const [notifs, setNotifs] = useState({
    emailOnSale: true,
    emailOnMessage: true,
    pushOnSale: false,
    marketing: false,
  });

  // Payment method
  const [payoutMethod, setPayoutMethod] = useState<'paypal' | 'bank' | 'crypto'>('paypal');

  const stats = useMemo(() => {
    const totalListings = sampleAccounts.length;
    const totalValue = sampleAccounts.reduce((s, a) => s + a.price, 0);
    const averagePrice = Math.round(totalListings ? totalValue / totalListings : 0);
    const featuredCount = sampleAccounts.filter((a) => a.featured).length;
    return { totalListings, averagePrice, featuredCount };
  }, []);

  const handleDeactivateAccount = () => setIsAccountDeactivated(true);

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'account', label: 'Account' },
    { key: 'security', label: 'Security' },
    { key: 'notifications', label: 'Notifications' },
    { key: 'payment', label: 'Payment' },
  ];

  const Toggle = ({ on, onToggle }: { on: boolean; onToggle: () => void }) => (
    <button
      onClick={onToggle}
      style={{
        width: '40px', height: '22px', borderRadius: '999px', border: 'none',
        background: on ? DS.acc : DS.s3, cursor: 'pointer', position: 'relative',
        transition: 'background 0.2s', flexShrink: 0,
      }}
    >
      <div style={{
        width: '16px', height: '16px', borderRadius: '50%', background: '#fff',
        position: 'absolute', top: '3px',
        left: on ? '21px' : '3px', transition: 'left 0.2s',
      }} />
    </button>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: DS.s1, color: DS.ink, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Sidebar stats={stats} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <main style={{ padding: '32px' }}>

          <h1 style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 24px', color: DS.ink }}>
            Settings
          </h1>

          {/* Tab bar */}
          <div style={{ borderBottom: `1px solid ${DS.ln}`, marginBottom: '28px', display: 'flex' }}>
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  padding: '12px 20px', fontSize: '14px', fontWeight: 500,
                  color: activeTab === tab.key ? DS.acc : DS.mu,
                  borderBottom: activeTab === tab.key ? `2px solid ${DS.acc}` : '2px solid transparent',
                  background: 'transparent', border: 'none',
                  cursor: 'pointer', fontFamily: 'inherit', marginBottom: '-1px',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ maxWidth: '720px' }}>

            {/* Account tab */}
            {activeTab === 'account' && (
              <div>
                {/* Avatar row */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '16px',
                  marginBottom: '24px', padding: '20px',
                  background: DS.s2, border: `1px solid ${DS.ln}`, borderRadius: '8px',
                }}>
                  <div style={{
                    width: '64px', height: '64px', borderRadius: '50%',
                    background: DS.s3, display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: '24px', fontWeight: 700, color: DS.ink,
                    flexShrink: 0,
                  }}>U</div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 500, color: DS.ink, marginBottom: '8px' }}>
                      Profile photo
                    </div>
                    <button style={{
                      padding: '7px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 500,
                      background: 'transparent', border: `1px solid ${DS.ln}`, color: DS.mu,
                      cursor: 'pointer', fontFamily: 'inherit',
                    }}>
                      Change photo
                    </button>
                  </div>
                </div>

                {/* Profile form */}
                <div style={{
                  background: DS.s2, border: `1px solid ${DS.ln}`, borderRadius: '8px', padding: '20px',
                  marginBottom: '20px',
                }}>
                  <div style={{ fontSize: '15px', fontWeight: 600, color: DS.ink, marginBottom: '20px' }}>
                    Profile information
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <label style={labelStyle}>Display name</label>
                      <input type="text" placeholder="Your name" style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Email</label>
                      <input type="email" placeholder="you@example.com" style={inputStyle} />
                    </div>
                  </div>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={labelStyle}>Bio</label>
                    <textarea
                      placeholder="Tell buyers about yourself..."
                      rows={3}
                      style={{ ...inputStyle, resize: 'vertical' }}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Country</label>
                    <select style={{ ...inputStyle }}>
                      <option value="">Select country</option>
                      <option>Pakistan</option>
                      <option>United States</option>
                      <option>United Kingdom</option>
                      <option>Germany</option>
                      <option>Australia</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginBottom: '32px' }}>
                  <button style={{
                    padding: '10px 20px', borderRadius: '6px', fontSize: '14px', fontWeight: 500,
                    background: DS.cta, border: 'none', color: '#fff',
                    cursor: 'pointer', fontFamily: 'inherit',
                  }}>Save changes</button>
                  <button style={{
                    padding: '10px 20px', borderRadius: '6px', fontSize: '14px', fontWeight: 500,
                    background: 'transparent', border: `1px solid ${DS.ln}`, color: DS.mu,
                    cursor: 'pointer', fontFamily: 'inherit',
                  }}>Cancel</button>
                </div>

                {/* Danger zone */}
                {!isAccountDeactivated ? (
                  <div style={{
                    background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.3)',
                    borderRadius: '8px', padding: '20px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <AlertTriangle style={{ width: '18px', height: '18px', color: '#ef4444' }} />
                      <span style={{ fontSize: '15px', fontWeight: 600, color: '#ef4444' }}>Danger zone</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 500, color: DS.ink, marginBottom: '4px' }}>
                          Deactivate account
                        </div>
                        <div style={{ fontSize: '13px', color: DS.mu, maxWidth: '480px' }}>
                          Deactivating your account will disable access and hide your profile from other users.
                          Your listings will be removed from the marketplace. This can be undone within 30 days.
                        </div>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button style={{
                            padding: '9px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 500,
                            background: '#e63946', border: 'none', color: '#fff',
                            cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0,
                          }}>Deactivate account</button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-gray-800 border-gray-700">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-white">Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription className="text-gray-400">
                              This action will deactivate your account. You can reactivate it within 30 days.
                              After that, your account and all associated data will be permanently deleted.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="bg-gray-700 hover:bg-gray-600 text-white border-gray-600">
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={handleDeactivateAccount}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Deactivate
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                ) : (
                  <div style={{
                    background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.3)',
                    borderRadius: '8px', padding: '20px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px',
                  }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: '#f59e0b', marginBottom: '4px' }}>
                        Account deactivated
                      </div>
                      <div style={{ fontSize: '13px', color: DS.mu }}>
                        You have 30 days to reactivate before it's permanently deleted.
                      </div>
                    </div>
                    <button style={{
                      padding: '9px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 500,
                      background: DS.cta, border: 'none', color: '#fff',
                      cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0,
                    }}>Reactivate account</button>
                  </div>
                )}
              </div>
            )}

            {/* Security tab */}
            {activeTab === 'security' && (
              <div style={{
                background: DS.s2, border: `1px solid ${DS.ln}`, borderRadius: '8px', padding: '20px',
              }}>
                <div style={{ fontSize: '15px', fontWeight: 600, color: DS.ink, marginBottom: '20px' }}>
                  Change password
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
                  {[
                    { label: 'Current password', placeholder: 'Enter current password' },
                    { label: 'New password', placeholder: 'At least 8 characters' },
                    { label: 'Confirm new password', placeholder: 'Repeat new password' },
                  ].map((f) => (
                    <div key={f.label}>
                      <label style={labelStyle}>{f.label}</label>
                      <input type="password" placeholder={f.placeholder} style={inputStyle} />
                    </div>
                  ))}
                </div>
                <button style={{
                  padding: '10px 20px', borderRadius: '6px', fontSize: '14px', fontWeight: 500,
                  background: DS.cta, border: 'none', color: '#fff',
                  cursor: 'pointer', fontFamily: 'inherit', marginBottom: '24px',
                }}>Update password</button>

                <div style={{ borderTop: `1px solid ${DS.ln}`, paddingTop: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 500, color: DS.ink, marginBottom: '4px' }}>
                        Two-factor authentication
                      </div>
                      <div style={{ fontSize: '13px', color: DS.mu }}>
                        Add an extra layer of security to your account
                      </div>
                    </div>
                    <Toggle on={false} onToggle={() => {}} />
                  </div>
                </div>
              </div>
            )}

            {/* Notifications tab */}
            {activeTab === 'notifications' && (
              <div style={{
                background: DS.s2, border: `1px solid ${DS.ln}`, borderRadius: '8px', overflow: 'hidden',
              }}>
                {([
                  { key: 'emailOnSale', label: 'Email on sale', desc: 'Receive an email when your listing sells' },
                  { key: 'emailOnMessage', label: 'Email on message', desc: 'Receive an email when a buyer messages you' },
                  { key: 'pushOnSale', label: 'Push on sale', desc: 'Push notification when a listing sells' },
                  { key: 'marketing', label: 'Marketing emails', desc: 'Promotions, tips and platform updates' },
                ] as const).map((item, i) => (
                  <div key={item.key} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '16px 20px',
                    borderBottom: i < 3 ? `1px solid ${DS.ln}` : 'none',
                  }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 500, color: DS.ink, marginBottom: '2px' }}>
                        {item.label}
                      </div>
                      <div style={{ fontSize: '13px', color: DS.mu }}>{item.desc}</div>
                    </div>
                    <Toggle
                      on={notifs[item.key]}
                      onToggle={() => setNotifs((prev) => ({ ...prev, [item.key]: !prev[item.key] }))}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Payment tab */}
            {activeTab === 'payment' && (
              <div style={{
                background: DS.s2, border: `1px solid ${DS.ln}`, borderRadius: '8px', padding: '20px',
              }}>
                <div style={{ fontSize: '15px', fontWeight: 600, color: DS.ink, marginBottom: '20px' }}>
                  Payout method
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {([
                    { key: 'paypal', label: 'PayPal', desc: 'Receive payouts to your PayPal account' },
                    { key: 'bank', label: 'Bank transfer', desc: 'Direct bank transfer (1–3 business days)' },
                    { key: 'crypto', label: 'Cryptocurrency', desc: 'USDT or BTC payout to your wallet' },
                  ] as const).map((opt) => (
                    <label key={opt.key} style={{
                      display: 'flex', alignItems: 'center', gap: '14px',
                      padding: '14px 16px', borderRadius: '8px', cursor: 'pointer',
                      border: payoutMethod === opt.key ? `1px solid ${DS.la}` : `1px solid ${DS.ln}`,
                      background: payoutMethod === opt.key ? DS.accS : DS.s1,
                    }}>
                      <input
                        type="radio"
                        name="payout"
                        value={opt.key}
                        checked={payoutMethod === opt.key}
                        onChange={() => setPayoutMethod(opt.key)}
                        style={{ accentColor: DS.acc, width: '16px', height: '16px' }}
                      />
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 500, color: DS.ink, marginBottom: '2px' }}>
                          {opt.label}
                        </div>
                        <div style={{ fontSize: '13px', color: DS.mu }}>{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
                <button style={{
                  marginTop: '20px', padding: '10px 20px', borderRadius: '6px', fontSize: '14px', fontWeight: 500,
                  background: DS.cta, border: 'none', color: '#fff',
                  cursor: 'pointer', fontFamily: 'inherit',
                }}>Save payout method</button>
              </div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}
