import React, { useState, useEffect } from 'react';

const API_BASE = process.env.REACT_APP_API_URL || '';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [isLoginView, setIsLoginView] = useState(true);
  
  // Auth State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Dashboard State
  const [stack, setStack] = useState('');
  const [users, setUsers] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [costResult, setCostResult] = useState(null);
  const [health, setHealth] = useState({ cpu_usage: 0, ram_usage: 0 });
  const [history, setHistory] = useState([]);

  // Auth Handler
  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = isLoginView ? '/login' : '/register';
    
    let body, headers;
    if (isLoginView) {
      headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
      body = new URLSearchParams({ username, password });
    } else {
      headers = { 'Content-Type': 'application/json' };
      body = JSON.stringify({ username, password });
    }

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers,
        body,
      });
      const data = await res.json();
      if (res.ok) {
        setToken(data.access_token);
        localStorage.setItem('token', data.access_token);
      } else {
        setAuthError(data.detail || 'Authentication failed');
      }
    } catch (err) {
      setAuthError('Network error connecting to backend');
    }
  };

  const logout = () => {
    setToken(null);
    localStorage.removeItem('token');
    setHistory([]);
    setAiResult(null);
    setCostResult(null);
  };

  // Dashboard Fetching
  useEffect(() => {
    if (!token) return;
    const fetchData = async () => {
      try {
        const headers = { 'Authorization': `Bearer ${token}` };
        const [healthRes, historyRes] = await Promise.all([
          fetch(`${API_BASE}/system-health`),
          fetch(`${API_BASE}/history`, { headers })
        ]);
        if (healthRes.ok) setHealth(await healthRes.json());
        if (historyRes.ok) {
          const data = await historyRes.json();
          setHistory(Array.isArray(data) ? data : []);
        } else if (historyRes.status === 401) {
          logout();
        }
      } catch (e) { console.error("Data fetch failed", e); }
    };
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [token]);

  const analyzeStack = async () => {
    if (!stack.trim() || !token) return;
    const res = await fetch(`${API_BASE}/analyze-stack`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ tech_stack: stack }),
    });
    if (res.ok) setAiResult(await res.json());
  };

  const predictCost = async () => {
    if (!users || !token) return;
    const res = await fetch(`${API_BASE}/predict-cost`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ users: parseInt(users) }),
    });
    if (res.ok) setCostResult(await res.json());
  };

  if (!token) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div className="glass-panel animate-fade-in" style={{ maxWidth: '400px', width: '100%', textAlign: 'center' }}>
          <h1 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Genesis Cloud</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>{isLoginView ? 'Welcome back, engineer.' : 'Create your secure account.'}</p>
          
          <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <input 
              type="text" 
              className="input-modern" 
              placeholder="Username" 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              required 
            />
            <input 
              type="password" 
              className="input-modern" 
              placeholder="Password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
            />
            {authError && <div style={{ color: '#ef4444', fontSize: '0.85rem', textAlign: 'left' }}>{authError}</div>}
            <button type="submit" className="btn-modern btn-primary" style={{ marginTop: '10px' }}>
              {isLoginView ? 'Authenticate' : 'Register Account'}
            </button>
          </form>
          
          <div style={{ marginTop: '25px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            {isLoginView ? "Don't have an access key? " : "Already registered? "}
            <span 
              onClick={() => setIsLoginView(!isLoginView)} 
              style={{ color: 'var(--primary-accent)', cursor: 'pointer', fontWeight: '600' }}
            >
              {isLoginView ? 'Request Access' : 'Sign In'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ padding: '40px 20px', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Header & Health Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h1 className="gradient-text" style={{ fontSize: '2.5rem', letterSpacing: '-1px' }}>Genesis Terminal</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '5px' }}>Logged in. Secure connection established.</p>
        </div>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <div className="glass-panel" style={{ padding: '15px 25px', display: 'flex', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '5px', letterSpacing: '1px' }}>CPU LOAD</div>
              <div style={{ color: 'var(--primary-accent)', fontWeight: '600' }}>{health.cpu_usage}%</div>
            </div>
            <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)' }}></div>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '5px', letterSpacing: '1px' }}>RAM ALLOC</div>
              <div style={{ color: 'var(--secondary-accent)', fontWeight: '600' }}>{health.ram_usage}%</div>
            </div>
          </div>
          <button onClick={logout} className="btn-modern" style={{ padding: '12px 20px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)', width: 'auto' }}>
            Logout
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px' }}>
        
        {/* Module: Automation */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ color: 'var(--primary-accent)' }}>⚡</span> Infrastructure Gen
          </h2>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <input type="text" placeholder="Environment type (e.g. Node, Python)" value={stack} onChange={(e) => setStack(e.target.value)} className="input-modern" />
          </div>
          <button onClick={analyzeStack} className="btn-modern btn-primary">Generate Docker Config</button>

          {aiResult && (
            <div className="animate-fade-in" style={{ marginTop: '25px', padding: '20px', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p style={{ color: 'var(--success)', marginBottom: '15px', fontSize: '0.9rem', fontWeight: '500' }}>{aiResult.recommendation}</p>
              <pre style={{ color: 'var(--text-muted)', overflowX: 'auto', margin: 0, fontSize: '0.85rem' }}><code>{aiResult.generated_code}</code></pre>
            </div>
          )}
        </div>

        {/* Module: ML Prediction */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ color: 'var(--secondary-accent)' }}>🧠</span> Cost Engine ML
          </h2>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <input type="number" placeholder="Projected monthly users" value={users} onChange={(e) => setUsers(e.target.value)} className="input-modern" />
          </div>
          <button onClick={predictCost} className="btn-modern btn-secondary">Run Projection Model</button>

          {costResult && (
            <div className="animate-fade-in" style={{ marginTop: '25px', padding: '30px', textAlign: 'center', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '5px' }}>Projected Monthly Opex</div>
              <div style={{ fontSize: '3rem', fontWeight: '800', color: 'var(--success)', textShadow: '0 0 20px rgba(16,185,129,0.3)' }}>${costResult.predicted_monthly_cost}</div>
              <div style={{ color: 'var(--primary-accent)', fontSize: '0.85rem', marginTop: '10px', fontWeight: '500', background: 'rgba(59,130,246,0.1)', padding: '5px 10px', borderRadius: '20px', display: 'inline-block' }}>
                Confidence: {(costResult.confidence_score * 100).toFixed(0)}%
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Real-World Audit Log */}
      <div className="glass-panel" style={{ marginTop: '30px' }}>
        <h3 style={{ color: 'var(--text-main)', fontSize: '1.2rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ color: '#f59e0b' }}>🛡️</span> Live Audit Log
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {history.length > 0 ? history.map((entry, index) => (
            <div key={entry._id || index} className="animate-fade-in" style={{ padding: '16px', background: 'rgba(0,0,0,0.25)', borderRadius: '12px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', borderLeft: `3px solid ${entry.type === 'cost' ? 'var(--secondary-accent)' : 'var(--primary-accent)'}` }}>
              <div style={{ minWidth: '100px', fontWeight: '600', color: entry.type === 'cost' ? 'var(--secondary-accent)' : 'var(--primary-accent)' }}>
                {entry.type.toUpperCase()}
              </div>
              <div style={{ color: 'var(--text-muted)', flex: 1 }}>
                Query Input: <span style={{ color: 'white' }}>{entry.input}</span>
              </div>
            </div>
          )) : (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No recent activity found for your account.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}

export default App;