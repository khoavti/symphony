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
  chain: string;
  network: string;
  status: string;
  balance: number;
  label: string;
  createdAt: string;
}

interface Transaction {
  id: string;
  type: string;
  status: string;
  amount: number;
  fee: number;
  fromAddress?: string;
  toAddress?: string;
  txHash?: string;
  chain: string;
  createdAt: string;
}

interface Portfolio {
  totalValue: number;
  totalProfitLoss: number;
  totalProfitLossPercent: number;
  holdings: Array<{
    asset: {
      symbol: string;
      name: string;
      currentPrice: number;
      priceChange24h: number;
    };
    quantity: number;
    currentValue: number;
    profitLoss: number;
    profitLossPercent: number;
    allocation: number;
  }>;
}

interface Props {
  token: string;
  onLogout: () => void;
}

export default function Dashboard({ token, onLogout }: Props) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'portfolio' | 'wallets' | 'transactions' | 'transfer'>('portfolio');
  
  // Transfer form state
  const [transferForm, setTransferForm] = useState({
    walletId: '',
    type: 'deposit',
    amount: '',
    toAddress: '',
  });

  useEffect(() => {
    apiClient.setToken(token);
    loadData();
  }, [token]);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [userRes, walletsRes, transactionsRes, portfolioRes] = await Promise.all([
        apiClient.get<UserProfile>('/auth/me'),
        apiClient.get<Wallet[]>('/wallet'),
        apiClient.get<Transaction[]>('/transaction?limit=20'),
        apiClient.get<Portfolio>('/portfolio'),
      ]);
      
      setUser(userRes);
      setWallets(walletsRes);
      setTransactions(transactionsRes);
      setPortfolio(portfolioRes);
    } catch (err: any) {
      console.error('[Dashboard] Error:', err);
      setError(err?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWallet = async (chain: string, label: string) => {
    try {
      await apiClient.post('/wallet/create', { chain, label });
      await loadData();
      alert('✅ Wallet created successfully!');
    } catch (err: any) {
      alert('❌ ' + (err?.message || 'Failed to create wallet'));
    }
  };

  const handleTransaction = async () => {
    const { walletId, type, amount, toAddress } = transferForm;
    
    if (!walletId || !amount || parseFloat(amount) <= 0) {
      alert('❌ Please fill all required fields');
      return;
    }

    try {
      const endpoint = `/transaction/${type}`;
      const body: any = {
        walletId,
        amount: parseFloat(amount),
      };

      if (type === 'withdraw' && !toAddress) {
        alert('❌ Recipient address is required for withdrawals');
        return;
      }

      if (type === 'withdraw') {
        body.toAddress = toAddress;
      }

      await apiClient.post(endpoint, body);
      alert(`✅ ${type.charAt(0).toUpperCase() + type.slice(1)} completed!`);
      
      // Reset form
      setTransferForm({ walletId: '', type: 'deposit', amount: '', toAddress: '' });
      await loadData();
    } catch (err: any) {
      alert('❌ ' + (err?.message || 'Transaction failed'));
    }
  };

  if (loading && !user) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '20px' }}>⏳ Loading dashboard...</div>
      </div>
    );
  }

  const totalBalance = wallets.reduce((sum, w) => sum + Number(w.balance), 0);

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '20px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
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
          <div style={{ background: '#f8d7da', color: '#721c24', padding: '12px', borderRadius: '4px', marginBottom: '20px', border: '1px solid #f5c6cb' }}>
            ❌ {error}
          </div>
        )}

        {/* Stats Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px', marginBottom: '20px' }}>
          <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px', borderRadius: '8px', color: 'white' }}>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>Total Balance</div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', marginTop: '5px' }}>
              ${totalBalance.toFixed(2)}
            </div>
          </div>
          
          <div style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', padding: '20px', borderRadius: '8px', color: 'white' }}>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>Portfolio Value</div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', marginTop: '5px' }}>
              ${portfolio?.totalValue.toFixed(2) || '0.00'}
            </div>
          </div>
          
          <div style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', padding: '20px', borderRadius: '8px', color: 'white' }}>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>Wallets</div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', marginTop: '5px' }}>
              {wallets.length}
            </div>
          </div>
          
          <div style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', padding: '20px', borderRadius: '8px', color: 'white' }}>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>Transactions</div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', marginTop: '5px' }}>
              {transactions.length}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', overflowX: 'auto' }}>
          {['portfolio', 'wallets', 'transactions', 'transfer'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              style={{
                padding: '10px 20px',
                background: activeTab === tab ? '#007bff' : '#e9ecef',
                color: activeTab === tab ? 'white' : '#000',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold',
                textTransform: 'capitalize',
                whiteSpace: 'nowrap',
              }}
            >
              {tab === 'portfolio' && '📊'} {tab === 'wallets' && '💰'} {tab === 'transactions' && '📜'} {tab === 'transfer' && '💸'} {tab}
            </button>
          ))}
        </div>

        {/* Portfolio Tab */}
        {activeTab === 'portfolio' && (
          <div style={{ background: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h2 style={{ marginTop: 0 }}>📊 Portfolio Overview</h2>
            
            {portfolio && portfolio.holdings.length > 0 ? (
              <>
                <div style={{ marginBottom: '30px', padding: '20px', background: '#f9f9f9', borderRadius: '8px' }}>
                  <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Total Profit/Loss</div>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: portfolio.totalProfitLoss >= 0 ? '#28a745' : '#dc3545' }}>
                    ${portfolio.totalProfitLoss.toFixed(2)} ({portfolio.totalProfitLossPercent.toFixed(2)}%)
                  </div>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #dee2e6' }}>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Asset</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Quantity</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Current Price</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Value</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>P/L</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Allocation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {portfolio.holdings.map((holding, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #dee2e6' }}>
                        <td style={{ padding: '12px' }}>
                          <div style={{ fontWeight: 'bold' }}>{holding.asset.symbol}</div>
                          <div style={{ fontSize: '12px', color: '#666' }}>{holding.asset.name}</div>
                        </td>
                        <td style={{ padding: '12px', textAlign: 'right' }}>{holding.quantity.toFixed(4)}</td>
                        <td style={{ padding: '12px', textAlign: 'right' }}>${holding.asset.currentPrice.toFixed(2)}</td>
                        <td style={{ padding: '12px', textAlign: 'right', fontWeight: 'bold' }}>${holding.currentValue.toFixed(2)}</td>
                        <td style={{ padding: '12px', textAlign: 'right', color: holding.profitLoss >= 0 ? '#28a745' : '#dc3545', fontWeight: 'bold' }}>
                          {holding.profitLoss >= 0 ? '+' : ''}{holding.profitLoss.toFixed(2)} ({holding.profitLossPercent.toFixed(2)}%)
                        </td>
                        <td style={{ padding: '12px', textAlign: 'right' }}>{holding.allocation.toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            ) : (
              <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
                <div style={{ fontSize: '48px', marginBottom: '10px' }}>📊</div>
                <div>No holdings yet. Deposit funds to start trading!</div>
              </div>
            )}
          </div>
        )}

        {/* Wallets Tab */}
        {activeTab === 'wallets' && (
          <div style={{ background: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0 }}>💰 My Wallets</h2>
              <button
                onClick={() => {
                  const chain = prompt('Enter chain (ETHEREUM, BITCOIN, SOLANA, POLYGON, BINANCE_SMART_CHAIN):');
                  if (chain) {
                    const label = prompt('Enter wallet label (optional):') || `${chain} Wallet`;
                    handleCreateWallet(chain, label);
                  }
                }}
                style={{
                  padding: '10px 20px',
                  background: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                ➕ Create Wallet
              </button>
            </div>

            {wallets.length > 0 ? (
              <div style={{ display: 'grid', gap: '15px' }}>
                {wallets.map((wallet) => (
                  <div key={wallet.id} style={{ border: '1px solid #dee2e6', borderRadius: '8px', padding: '20px', background: '#f9f9f9' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                      <div>
                        <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
                          {wallet.chain} • {wallet.label}
                        </div>
                        <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                          {wallet.network} • {wallet.status}
                        </div>
                      </div>
                      <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#007bff' }}>
                        ${Number(wallet.balance).toFixed(2)}
                      </div>
                    </div>
                    <div style={{ fontSize: '11px', fontFamily: 'monospace', color: '#666', wordBreak: 'break-all', background: 'white', padding: '10px', borderRadius: '4px' }}>
                      {wallet.address}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
                <div style={{ fontSize: '48px', marginBottom: '10px' }}>💰</div>
                <div>No wallets found. Create your first wallet to get started!</div>
              </div>
            )}
          </div>
        )}

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <div style={{ background: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h2 style={{ marginTop: 0 }}>📜 Transaction History</h2>
            
            {transactions.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #dee2e6' }}>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Type</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Amount</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Fee</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Chain</th>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => (
                      <tr key={tx.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                        <td style={{ padding: '12px' }}>
                          <span style={{ 
                            padding: '4px 8px', 
                            borderRadius: '4px', 
                            fontSize: '12px',
                            background: tx.type === 'DEPOSIT' ? '#d4edda' : tx.type === 'WITHDRAW' ? '#f8d7da' : '#d1ecf1',
                            color: tx.type === 'DEPOSIT' ? '#155724' : tx.type === 'WITHDRAW' ? '#721c24' : '#0c5460',
                          }}>
                            {tx.type}
                          </span>
                        </td>
                        <td style={{ padding: '12px' }}>
                          <span style={{
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            background: tx.status === 'COMPLETED' ? '#d4edda' : tx.status === 'PENDING' ? '#fff3cd' : '#f8d7da',
                            color: tx.status === 'COMPLETED' ? '#155724' : tx.status === 'PENDING' ? '#856404' : '#721c24',
                          }}>
                            {tx.status}
                          </span>
                        </td>
                        <td style={{ padding: '12px', textAlign: 'right', fontWeight: 'bold' }}>
                          ${Number(tx.amount).toFixed(2)}
                        </td>
                        <td style={{ padding: '12px', textAlign: 'right', color: '#666' }}>
                          ${Number(tx.fee).toFixed(4)}
                        </td>
                        <td style={{ padding: '12px' }}>{tx.chain}</td>
                        <td style={{ padding: '12px', fontSize: '12px', color: '#666' }}>
                          {new Date(tx.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
                <div style={{ fontSize: '48px', marginBottom: '10px' }}>📜</div>
                <div>No transactions yet</div>
              </div>
            )}
          </div>
        )}

        {/* Transfer Tab */}
        {activeTab === 'transfer' && (
          <div style={{ background: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h2 style={{ marginTop: 0 }}>💸 Deposit / Withdraw</h2>
            
            <div style={{ maxWidth: '500px' }}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Wallet</label>
                <select
                  value={transferForm.walletId}
                  onChange={(e) => setTransferForm({ ...transferForm, walletId: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                >
                  <option value="">Select wallet...</option>
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.label} ({w.chain}) - ${Number(w.balance).toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Transaction Type</label>
                <select
                  value={transferForm.type}
                  onChange={(e) => setTransferForm({ ...transferForm, type: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                >
                  <option value="deposit">Deposit</option>
                  <option value="withdraw">Withdraw</option>
                </select>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Amount (USD)</label>
                <input
                  type="number"
                  value={transferForm.amount}
                  onChange={(e) => setTransferForm({ ...transferForm, amount: e.target.value })}
                  placeholder="0.00"
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
              </div>

              {transferForm.type === 'withdraw' && (
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Recipient Address</label>
                  <input
                    type="text"
                    value={transferForm.toAddress}
                    onChange={(e) => setTransferForm({ ...transferForm, toAddress: e.target.value })}
                    placeholder="0x..."
                    style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                  />
                </div>
              )}

              <button
                onClick={handleTransaction}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '16px',
                }}
              >
                {transferForm.type === 'deposit' ? '⬇️ Deposit' : '⬆️ Withdraw'}
              </button>

              <div style={{ marginTop: '20px', padding: '15px', background: '#fff3cd', borderRadius: '4px', fontSize: '14px', color: '#856404' }}>
                ℹ️ Demo mode: Deposits add funds instantly, withdrawals deduct from balance. Real blockchain transactions would require gas fees and confirmations.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
