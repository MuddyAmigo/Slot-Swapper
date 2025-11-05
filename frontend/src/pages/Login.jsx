import React, {useState} from 'react';
import API from '../api';
import { useNavigate, Link } from 'react-router-dom';

export default function Login(){
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const nav = useNavigate();
  
  async function submit(e){
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      const res = await API.post('/auth/login', {email, password});
      localStorage.setItem('token', res.data.accessToken);
      nav('/');
    } catch(e) {
      setError(e.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  }
  
  return (
    <div className="page-container" style={{maxWidth: '500px', margin: '0 auto'}}>
      <h2>🔐 Login</h2>
      
      {error && <div className="error-alert">⚠️ {error}</div>}
      
      <form onSubmit={submit}>
        <input 
          type="email"
          placeholder="Email" 
          value={email} 
          onChange={e=>setEmail(e.target.value)}
          disabled={loading}
          required
        />
        <input 
          type="password" 
          placeholder="Password" 
          value={password} 
          onChange={e=>setPassword(e.target.value)}
          disabled={loading}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      
      <p style={{textAlign: 'center', marginTop: '20px'}}>
        Don't have an account? <Link to="/signup" style={{color: '#667eea', fontWeight: 600}}>Sign up</Link>
      </p>
    </div>
  );
}