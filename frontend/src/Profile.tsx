import { useEffect, useState } from 'react';
import { apiClient } from './api';

interface UserProfile {
  id: string;
  email: string;
  role: string;
  status: string;
  kycStatus: string;
  createdAt: string;
}

interface Wallet {
  id: string;
  userId: string;
  address: string;
  balance: number;
  createdAt: string;
}

interface Props {
  token: string;
  onLogout: () => void;
}

export default function Profile({ token, onLogout }: Props) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'profile' | 'wallet'>('profile');

  useEffect(() => {
    // Ensure token is set in API client
    apiClient.setToken(token);
    fetchUserProfile();
  }, [token]);

  const fetchUserProfile = async () => {
    setLoading(true);
    setError('');
    try {
      console.log('[Profile] Fetching user profile...');
      const userRes = await apiClient.get<UserProfile>('/auth/me');
      setUser(userRes);
      console.log('[Profile] User:', userRes);
      
      await fetchWallet();
    } catch (err: any) {
      console.error('[Profile] Error:', err);
      setError(err?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchWallet = async () => {
    try {
      console.log('[Profile] Fetching wallet...');
      const walletRes = await apiClient.get<Wallet>('/wallet');
      setWallet(walletRes);
      
      const balanceRes = await apiClient.get<{ balance: number; currency: string }>('/wallet/balance');
      setBalance(balanceRes.balance);
      console.log('[Profile] Balance:', balanceRes);
    } catch (err: any) {
      console.log('[Profile] Wallet not found:', err?.message);
    }
  };

  const handleCreateWallet = async () => {
    setLoading(true);
    setError('');
    try {
      console.log('[Profile] Creating wallet...');
      const walletRes = await apiClient.post<Wallet>('/wallet/create', {});
      setWallet(walletRes);
      await fetchWallet();
      setError('');
    } catch (err: any) {
      console.error('[Profile] Error creating wallet:', err);
      setError(err?.message || 'Failed to create wallet');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !user) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '20px' }}>⏳ Loading profile...</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '20px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{ margin: '0 0 5px 0' }}>🎵 Symphony Dashboard</h1>
              <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>Welcome, {user?.email}</p>
            </div>
            <button
              onClick={onLogout}
              style={{
                padding: '10px 20px',
                background: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              🚪 Logout
            </button>
          </div>
        </div>

        {error && (
          <div
            style={{
              background: '#f8d7da',
              color: '#721c24',
              padding: '12px',
              borderRadius: '4px',
              marginBottom: '20px',
              border: '1px solid #f5c6cb',
            }}
          >
            ❌ {error}
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button
            onClick={() => setActiveTab('profile')}
            style={{
              padding: '10px 20px',
              background: activeTab === 'profile' ? '#007bff' : '#e9ecef',
              color: activeTab === 'profile' ? 'white' : '#000',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            👤 Profile
          </button>
          <button
            onClick={() => setActiveTab('wallet')}
            style={{
              padding: '10px 20px',
              background: activeTab === 'wallet' ? '#007bff' : '#e9ecef',
              color: activeTab === 'wallet' ? 'white' : '#000',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            💰 Wallet
          </button>
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && user && (
          <div style={{ background: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h2 style={{ marginTop: 0 }}>User Information</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div>
                <label style={{ fontWeight: 'bold', color: '#666' }}>Email</label>
                <div style={{ fontSize: '16px', marginTop: '5px', padding: '10px', background: '#f9f9f9', borderRadius: '4px' }}>
                  {user.email}
                </div>
              </div>

              <div>
                <label style={{ fontWeight: 'bold', color: '#666' }}>User ID</label>
                <div style={{ fontSize: '12px', marginTop: '5px', padding: '10px', background: '#f9f9f9', borderRadius: '4px', fontFamily: 'monospace', overflow: 'auto' }}>
                  {user.id}
                </div>
              </div>

              <div>
                <label style={{ fontWeight: 'bold', color: '#666' }}>Role</label>
                <div style={{ fontSize: '16px', marginTop: '5px', padding: '10px', background: '#e7f3ff', borderRadius: '4px', color: '#004085' }}>
                  {user.role}
                </div>
              </div>

              <div>
                <label style={{ fontWeight: 'bold', color: '#666' }}>Status</label>
                <div style={{ fontSize: '16px', marginTop: '5px', padding: '10px', background: user.status === 'ACTIVE' ? '#d4edda' : '#f8d7da', borderRadius: '4px', color: user.status === 'ACTIVE' ? '#155724' : '#721c24' }}>
                  {user.status === 'ACTIVE' ? '✅' : '❌'} {user.status}
                </div>
              </div>

              <div>
                <label style={{ fontWeight: 'bold', color: '#666' }}>KYC Status</label>
                <div style={{ fontSize: '16px', marginTop: '5px', padding: '10px', background: user.kycStatus === 'VERIFIED' ? '#d4edda' : '#fff3cd', borderRadius: '4px', color: user.kycStatus === 'VERIFIED' ? '#155724' : '#856404' }}>
                  {user.kycStatus === 'VERIFIED' ? '✅' : '⏳'} {user.kycStatus}
                </div>
              </div>

              <div>
                <label style={{ fontWeight: 'bold', color: '#666' }}>Member Since</label>
                <div style={{ fontSize: '14px', marginTop: '5px', padding: '10px', background: '#f9f9f9', borderRadius: '4px' }}>
                  {new Date(user.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>

            {user.kycStatus === 'PENDING' && (
              <div style={{ marginTop: '20px', padding: '15px', background: '#fff3cd', borderRadius: '4px', color: '#856404', border: '1px solid #ffeaa7' }}>
                ⚠️ Your account needs KYC verification to trade. Please contact support.
              </div>
            )}
          </div>
        )}

        {/* Wallet Tab */}
        {activeTab === 'wallet' && (
          <div style={{ background: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h2 style={{ marginTop: 0 }}>💰 Wallet Management</h2>

            {!wallet ? (
              <div style={{ padding: '20px', background: '#f9f9f9', borderRadius: '4px', textAlign: 'center' }}>
                <p style={{ color: '#666', marginBottom: '15px' }}>No wallet found. Create one to start trading.</p>
                <button
                  onClick={handleCreateWallet}
                  disabled={loading}
                  style={{
                    padding: '12px 30px',
                    background: '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontWeight: 'bold',
                    fontSize: '16px',
                    opacity: loading ? 0.6 : 1,
                  }}
                >
                  {loading ? '⏳ Creating...' : '➕ Create Wallet'}
                </button>
              </div>
            ) : (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                  <div>
                    <label style={{ fontWeight: 'bold', color: '#666' }}>Wallet Address</label>
                    <div style={{ fontSize: '12px', marginTop: '5px', padding: '10px', background: '#f9f9f9', borderRadius: '4px', fontFamily: 'monospace', overflow: 'auto', wordBreak: 'break-all' }}>
                      {wallet.address}
                    </div>
                  </div>

                  <div>
                    <label style={{ fontWeight: 'bold', color: '#666' }}>Wallet ID</label>
                    <div style={{ fontSize: '12px', marginTop: '5px', padding: '10px', background: '#f9f9f9', borderRadius: '4px', fontFamily: 'monospace', overflow: 'auto' }}>
                      {wallet.id}
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <label style={{ fontWeight: 'bold', color: '#666' }}>Balance</label>
                  <div style={{ fontSize: '36px', marginTop: '10px', padding: '20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '8px', color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
                    ${balance.toFixed(2)} USD
                  </div>
                </div>

                <div style={{ padding: '15px', background: '#e7f3ff', borderRadius: '4px', border: '1px solid #b8daff', color: '#004085', fontSize: '14px' }}>
                  ℹ️ This is a demo wallet. Balances are stored off-chain. Connect to blockchain for real transactions.
                </div>

                <button
                  onClick={fetchWallet}
                  style={{
                    marginTop: '15px',
                    padding: '10px 20px',
                    background: '#17a2b8',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                  }}
                >
                  🔄 Refresh Balance
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
