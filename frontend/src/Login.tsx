// src/Login.tsx
import { useState } from 'react';
import { authAPI } from './api';
import Debug from './Debug';

interface Props {
  onLoginSuccess: (token: string) => void;
}

export default function Login({ onLoginSuccess }: Props) {
  const [email, setEmail] = useState('admin@test.com');
  const [password, setPassword] = useState('admin123');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    setMessage('');
    try {
      console.log('='.repeat(60));
      console.log('LOGIN: Attempting login...');
      console.log('='.repeat(60));
      
      const result = await authAPI.login(email, password);
      localStorage.setItem('token', result.accessToken);
      setMessage('✅ Đăng nhập thành công! Chuyển sang trang cá nhân...');
      
      // Navigate to dashboard after 1 second
      setTimeout(() => {
        onLoginSuccess(result.accessToken);
      }, 1000);
      
      console.log('LOGIN: Success!');
    } catch (error: any) {
      console.error('LOGIN: Failed!', error);
      setMessage('❌ ' + (error?.message || 'Lỗi kết nối đến server'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '500px', margin: '0 auto', marginTop: '30px' }}>
      <h2>🎵 Đăng nhập Symphony</h2>
      <div style={{ marginBottom: '15px', padding: '12px', background: '#f0f0f0', borderRadius: '5px', fontSize: '14px' }}>
        <strong>Thông tin đăng nhập mặc định:</strong><br />
        Email: admin@test.com<br />
        Password: admin123
      </div>
      <input 
        style={{ width: '100%', padding: '10px', marginBottom: '10px', boxSizing: 'border-box', borderRadius: '4px', border: '1px solid #ccc' }}
        placeholder="Email" 
        value={email}
        onChange={e => setEmail(e.target.value)} 
        disabled={loading}
      />
      <input 
        style={{ width: '100%', padding: '10px', marginBottom: '15px', boxSizing: 'border-box', borderRadius: '4px', border: '1px solid #ccc' }}
        type="password" 
        placeholder="Password" 
        value={password}
        onChange={e => setPassword(e.target.value)}
        disabled={loading}
        onKeyPress={e => e.key === 'Enter' && !loading && submit()}
      />
      <button 
        style={{ width: '100%', padding: '10px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1, fontWeight: 'bold' }}
        onClick={submit}
        disabled={loading}
      >
        {loading ? '⏳ Đang đăng nhập...' : '🔓 Đăng nhập'}
      </button>
      {message && (
        <div style={{ marginTop: '15px', padding: '12px', borderRadius: '4px', background: message.includes('✅') ? '#d4edda' : '#f8d7da', fontSize: '14px', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          {message}
        </div>
      )}

      {/* Debug Component */}
      <Debug />
    </div>
  );
}
