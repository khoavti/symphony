// Debug component to test backend connectivity
import { useState } from 'react';
import { apiClient } from './api';

export default function Debug() {
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const testConnection = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    setShowDetails(true);
    try {
      console.log('='.repeat(60));
      console.log('DEBUG: Testing backend health...');
      console.log('='.repeat(60));
      
      const response = await apiClient.get<any>('/health');
      setResult(response);
    } catch (err: any) {
      console.error('DEBUG: Error:', err);
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  const testLogin = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    setShowDetails(true);
    try {
      console.log('='.repeat(60));
      console.log('DEBUG: Testing login...');
      console.log('='.repeat(60));
      
      const response = await apiClient.post<{ accessToken: string }>('/auth/login', {
        email: 'admin@test.com',
        password: 'admin123',
      });
      setResult(response);
    } catch (err: any) {
      console.error('DEBUG: Error:', err);
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', background: '#f9f9f9', borderRadius: '5px', marginTop: '20px', border: '2px solid #ddd' }}>
      <h3 style={{ marginTop: 0 }}>🐛 Debug Backend Connection</h3>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '15px', flexWrap: 'wrap' }}>
        <button
          onClick={testConnection}
          disabled={loading}
          style={{
            padding: '8px 16px',
            background: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
            fontWeight: 'bold',
          }}
        >
          {loading ? '⏳ Testing...' : '🏥 Test Health'}
        </button>
        <button
          onClick={testLogin}
          disabled={loading}
          style={{
            padding: '8px 16px',
            background: '#17a2b8',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
            fontWeight: 'bold',
          }}
        >
          {loading ? '⏳ Testing...' : '🔐 Test Login'}
        </button>
        <button
          onClick={() => setShowDetails(!showDetails)}
          style={{
            padding: '8px 16px',
            background: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          {showDetails ? '▼ Hide' : '▶ Show'} Details
        </button>
      </div>

      {showDetails && (
        <div style={{ background: '#fff', padding: '12px', borderRadius: '4px', marginBottom: '12px', border: '1px solid #ddd', fontSize: '12px', fontFamily: 'monospace' }}>
          <div><strong>Backend URL:</strong> {apiClient['baseURL'] || 'unknown'}</div>
          <div><strong>Environment:</strong> {typeof window !== 'undefined' ? 'Browser' : 'Node.js'}</div>
          <div><strong>Check with:</strong></div>
          <div style={{ background: '#f5f5f5', padding: '8px', marginTop: '8px' }}>
            docker compose ps<br />
            docker compose logs backend
          </div>
        </div>
      )}

      {error && (
        <div
          style={{
            background: '#f8d7da',
            color: '#721c24',
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '10px',
            fontSize: '13px',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            fontFamily: 'monospace',
            border: '1px solid #f5c6cb',
          }}
        >
          ❌ {error}
        </div>
      )}

      {result && (
        <div
          style={{
            background: '#d4edda',
            color: '#155724',
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '10px',
            fontSize: '13px',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            fontFamily: 'monospace',
            border: '1px solid #c3e6cb',
          }}
        >
          ✅ Success!<br />
          {JSON.stringify(result, null, 2)}
        </div>
      )}

      <details style={{ fontSize: '12px', marginTop: '10px', cursor: 'pointer' }}>
        <summary>📋 Console Instructions</summary>
        <p style={{ color: '#666', marginTop: '10px', background: '#f5f5f5', padding: '10px', borderRadius: '4px' }}>
          1. Open DevTools: <strong>F12</strong><br />
          2. Go to: <strong>Console</strong> tab<br />
          3. Click test buttons above<br />
          4. Look for messages with <strong>[API]</strong> prefix<br />
          5. Check error messages for clues
        </p>
      </details>
    </div>
  );
}
