import React, {useState} from 'react';
import API from '../api';
import { useNavigate, Link } from 'react-router-dom';

export default function Signup(){
  const [name, setName] = useState('');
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
      
      // Create account
      await API.post('/auth/signup', {name, email, password});
      
      // Automatically login
      const res = await API.post('/auth/login', {email, password});
      localStorage.setItem('token', res.data.accessToken);
      
      // Redirect to dashboard
      nav('/');
    } catch(e) {
      setError(e.response?.data?.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  }
  
  return (
    <div className="page-container" style={{maxWidth: '500px', margin: '0 auto'}}>
      <h2>📝 Sign Up</h2>
      
      {error && <div className="error-alert">⚠️ {error}</div>}
      
      <form onSubmit={submit}>
        <input 
          placeholder="Full Name" 
          value={name} 
          onChange={e=>setName(e.target.value)}
          disabled={loading}
          required
        />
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
          {loading ? 'Creating account...' : 'Sign Up'}
        </button>
      </form>
      
      <p style={{textAlign: 'center', marginTop: '20px'}}>
        Already have an account? <Link to="/login" style={{color: '#667eea', fontWeight: 600}}>Login</Link>
      </p>
    </div>
  );
}