import React, {useEffect, useState} from 'react';
import API from '../api';

export default function Marketplace(){
  const [market, setMarket] = useState([]);
  const [mine, setMine] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSlots, setSelectedSlots] = useState({});
  
  useEffect(()=> load(), []);
  
  async function load(){ 
    try {
      setLoading(true);
      setError('');
      const [marketRes, mineRes] = await Promise.all([
        API.get('/api/swappable-slots'),
        API.get('/events')
      ]);
      setMarket(marketRes.data);
      setMine(mineRes.data.filter(e=>e.status==='SWAPPABLE'));
    } catch(e) {
      setError('Failed to load marketplace');
    } finally {
      setLoading(false);
    }
  }
  
  async function request(theirId){ 
    const myId = selectedSlots[theirId];
    if(!myId) {
      alert('Please select one of your slots');
      return;
    }
    
    try {
      await API.post('/api/swap-request', { mySlotId: myId, theirSlotId: theirId });
      alert('✓ Swap request sent successfully!');
      await load();
    } catch(e) {
      alert('❌ Failed to send swap request');
    }
  }
  
  return (
    <div className="page-container">
      <h2>🔄 Marketplace</h2>
      
      {error && <div className="error-alert">⚠️ {error}</div>}
      
      <div className="section">
        <h3>Your Swappable Slots</h3>
        {loading ? (
          <div className="spinner"></div>
        ) : mine.length === 0 ? (
          <p>No swappable slots yet. Create events on Dashboard and mark them as swappable!</p>
        ) : (
          <ul>
            {mine.map(m=> (
              <li key={m.id}>
                <div className="content">
                  <strong>{m.title}</strong><br/>
                  📅 {new Date(m.startTime).toLocaleString()}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      
      <div className="section">
        <h3>Available Slots from Others</h3>
        {loading ? (
          <div className="spinner"></div>
        ) : market.length === 0 ? (
          <p>No slots available for swapping at the moment</p>
        ) : (
          <div className="marketplace-grid">
            {market.map(slot=> (
              <div key={slot.id} className="marketplace-card">
                <h4>{slot.title}</h4>
                <div className="info">📅 {new Date(slot.startTime).toLocaleString()}</div>
                <div className="info">👤 {slot.owner.email}</div>
                
                <div className="swap-section">
                  <select 
                    value={selectedSlots[slot.id] || ''}
                    onChange={e => setSelectedSlots({...selectedSlots, [slot.id]: e.target.value})}
                    disabled={mine.length === 0}
                  >
                    <option value="">Choose your slot to swap</option>
                    {mine.map(m=> (
                      <option key={m.id} value={m.id}>
                        {m.title} ({new Date(m.startTime).toLocaleString()})
                      </option>
                    ))}
                  </select>
                  <button 
                    onClick={() => request(slot.id)}
                    disabled={mine.length === 0}
                    style={{marginTop: '10px', width: '100%'}}
                  >
                    Request Swap
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}