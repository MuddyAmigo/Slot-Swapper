import React, {useEffect, useState} from 'react';
import API from '../api';

export default function Requests(){
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  useEffect(()=>fetchRequests(), []);
  
  async function fetchRequests(){ 
    try {
      setLoading(true);
      setError('');
      const r = await API.get('/api/requests');
      setIncoming(r.data.incoming);
      setOutgoing(r.data.outgoing);
    } catch(e) {
      setError('Failed to load requests');
    } finally {
      setLoading(false);
    }
  }
  
  async function respond(id, accept){ 
    try {
      await API.post(`/api/swap-response/${id}`, { accept });
      alert(accept ? '✓ Swap accepted!' : '✗ Swap rejected');
      await fetchRequests();
    } catch(e) {
      alert('Failed to respond to request');
    }
  }
  
  return (
    <div className="page-container">
      <h2>📬 Swap Requests</h2>
      
      {error && <div className="error-alert">⚠️ {error}</div>}
      
      {loading ? (
        <div>
          <div className="spinner"></div>
          <p className="loading-text">Loading requests...</p>
        </div>
      ) : (
        <>
          <div className="section">
            <h3>Incoming Requests</h3>
            {incoming.length === 0 ? (
              <p>No incoming swap requests</p>
            ) : (
              <ul>
                {incoming.map(r=> (
                  <li key={r.id}>
                    <div className="content">
                      <strong>From: {r.requester.email}</strong><br/>
                      Offering: {r.requesterEvent.title}<br/>
                      📅 {new Date(r.requesterEvent.startTime).toLocaleString()}
                    </div>
                    <div className="actions">
                      <button className="success" onClick={()=>respond(r.id, true)}>
                        ✓ Accept
                      </button>
                      <button className="danger" onClick={()=>respond(r.id, false)}>
                        ✗ Reject
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          
          <div className="section">
            <h3>Outgoing Requests</h3>
            {outgoing.length === 0 ? (
              <p>No outgoing swap requests</p>
            ) : (
              <ul>
                {outgoing.map(r=> (
                  <li key={r.id}>
                    <div className="content">
                      <strong>To: {r.requestee.email}</strong><br/>
                      <span className={`badge badge-${r.status.toLowerCase()}`}>
                        {r.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}