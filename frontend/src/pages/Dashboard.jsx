import React, {useEffect, useState} from 'react';
import API from '../api';

export default function Dashboard(){
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({title:'', startTime:'', endTime:''});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(()=>{ fetchEvents(); },[]);

  async function fetchEvents(){ 
    try {
      setLoading(true);
      setError('');
      const r = await API.get('/events'); 
      setEvents(r.data);
    } catch(e) {
      setError('Failed to load events. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function create(e){ 
    e.preventDefault();
    if (!form.title || !form.startTime || !form.endTime) {
      setError('Please fill all fields');
      return;
    }
    
    try {
      setSubmitting(true);
      setError('');
      await API.post('/events', form);
      setForm({title:'', startTime:'', endTime:''});
      setSuccess('Event created successfully!');
      setTimeout(() => setSuccess(''), 3000);
      await fetchEvents();
    } catch(e) {
      setError(e.response?.data?.message || 'Failed to create event');
    } finally {
      setSubmitting(false);
    }
  }

  async function toggle(ev){ 
    try {
      setError('');
      await API.patch(`/events/${ev.id}`, { 
        status: ev.status==='BUSY' ? 'SWAPPABLE' : 'BUSY' 
      });
      await fetchEvents();
    } catch(e) {
      setError('Failed to update event status');
    }
  }

  return (
    <div className="page-container">
      <h2>📅 Your Events</h2>
      
      {error && <div className="error-alert">⚠️ {error}</div>}
      {success && <div className="success-alert">✓ {success}</div>}

      <div className="section">
        <h3>Create New Event</h3>
        <form onSubmit={create}>
          <input 
            placeholder="Event title" 
            value={form.title} 
            onChange={e=>setForm({...form, title:e.target.value})} 
            disabled={submitting}
          />
          <input 
            type="datetime-local" 
            value={form.startTime} 
            onChange={e=>setForm({...form, startTime:e.target.value})}
            disabled={submitting}
          />
          <input 
            type="datetime-local" 
            value={form.endTime} 
            onChange={e=>setForm({...form, endTime:e.target.value})}
            disabled={submitting}
          />
          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Event'}
          </button>
        </form>
      </div>

      <div className="section">
        <h3>Your Schedule</h3>
        {loading ? (
          <div>
            <div className="spinner"></div>
            <p className="loading-text">Loading events...</p>
          </div>
        ) : events.length === 0 ? (
          <p>No events yet. Create your first event above!</p>
        ) : (
          <ul>
            {events.map(ev=> (
              <li key={ev.id}>
                <div className="content">
                  <strong>{ev.title}</strong><br/>
                  📅 {new Date(ev.startTime).toLocaleString()}<br/>
                  <span className={`badge badge-${ev.status.toLowerCase()}`}>
                    {ev.status}
                  </span>
                </div>
                <div className="actions">
                  <button 
                    className={ev.status==='BUSY' ? 'success' : 'secondary'}
                    onClick={()=>toggle(ev)}
                  >
                    {ev.status==='BUSY' ? '🔄 Make Swappable' : '🔒 Make Busy'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}