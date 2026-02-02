import { useState, useEffect } from 'react';
import Login from './Login';
import Dashboard from './Dashboard';
import { apiClient } from './api';

function App() {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if token exists in localStorage
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      console.log('[App] Found saved token');
      setToken(savedToken);
      apiClient.setToken(savedToken);
    }
    setIsLoading(false);
  }, []);

  const handleLoginSuccess = (newToken: string) => {
    console.log('[App] Login successful, setting token');
    setToken(newToken);
    apiClient.setToken(newToken);
  };

  const handleLogout = () => {
    console.log('[App] Logging out');
    localStorage.removeItem('token');
    setToken(null);
    apiClient.setToken(null);
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <div style={{ fontSize: '20px' }}>⏳ Loading...</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      {token ? (
        <Dashboard token={token} onLogout={handleLogout} />
      ) : (
        <Login onLoginSuccess={handleLoginSuccess} />
      )}
    </div>
  );
}

export default App;
