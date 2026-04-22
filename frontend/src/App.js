import React, { useState } from 'react';

function App() {
  const [stack, setStack] = useState('');
  const [result, setResult] = useState(null);

  const analyzeStack = async () => {
    const response = await fetch('http://127.0.0.1:8000/analyze-stack', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tech_stack: stack }),
    });
    const data = await response.json();
    setResult(data);
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'Arial', backgroundColor: '#0f172a', color: 'white', minHeight: '100vh' }}>
      <h1>🚀 Genesis Cloud AI</h1>
      <p>Enter your stack (e.g., Python, React) to get AI DevOps advice:</p>
      
      <input 
        type="text" 
        value={stack} 
        onChange={(e) => setStack(e.target.value)}
        style={{ padding: '10px', borderRadius: '4px', border: 'none', marginRight: '10px' }}
      />
      <button onClick={analyzeStack} style={{ padding: '10px 20px', cursor: 'pointer', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px' }}>
        Analyze
      </button>

      {result && (
        <div style={{ marginTop: '20px', padding: '20px', border: '1px solid #334155', borderRadius: '8px' }}>
          <h3>AI Recommendation:</h3>
          <p>{result.recommendation}</p>
        </div>
      )}
    </div>
  );
}

export default App;