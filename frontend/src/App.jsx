import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Marketplace from './pages/Marketplace';
import Requests from './pages/Requests';

function Private({ children }){
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
}

function Navigation() {
  const nav = useNavigate();
  const token = localStorage.getItem('token');
  
  function logout() {
    localStorage.removeItem('token');
    nav('/login');
  }
  
  if (!token) return null;
  
  return (
    <nav>
      <div>
        <Link to="/">📅 Dashboard</Link>
        <Link to="/market">🔄 Marketplace</Link>
        <Link to="/requests">📬 Requests</Link>
      </div>
      <button onClick={logout} className="danger">
        Logout
      </button>
    </nav>
  );
}

export default function App(){
  return (
    <BrowserRouter>
      <Navigation />
      <Routes>
        <Route path="/login" element={<Login/>} />
        <Route path="/signup" element={<Signup/>} />
        <Route path="/" element={<Private><Dashboard/></Private>} />
        <Route path="/market" element={<Private><Marketplace/></Private>} />
        <Route path="/requests" element={<Private><Requests/></Private>} />
      </Routes>
    </BrowserRouter>
  );
}