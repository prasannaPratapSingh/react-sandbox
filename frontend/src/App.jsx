import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Settings, Share2, Layers, Cpu } from 'lucide-react';
import CodeEditor from './components/CodeEditor';
import PreviewPanel from './components/PreviewPanel';

const DEFAULT_CODE = `import React from 'react';

export default function App() {
  return (
    <div style={{ 
      padding: '2rem', 
      fontFamily: 'sans-serif',
      textAlign: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh',
      color: 'white',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center'
    }}>
      <h1>Hello from Sandbox!</h1>
      <p>Edit the code on the left to see live changes.</p>
      <div style={{
        marginTop: '20px',
        padding: '20px',
        background: 'rgba(255,255,255,0.1)',
        borderRadius: '12px',
        backdropFilter: 'blur(10px)'
      }}>
        <h2>Interactive Component</h2>
        <button 
          onClick={() => alert('Clicked!')}
          style={{
            padding: '10px 20px',
            borderRadius: '8px',
            border: 'none',
            background: 'white',
            color: '#764ba2',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          Click Me
        </button>
      </div>
    </div>
  );
}`;

function App() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [status, setStatus] = useState('idle'); // idle, executing, completed, error
  const [jobId, setJobId] = useState(null);
  const [result, setResult] = useState({ previewUrl: '', logs: '' });
  const pollingInterval = useRef(null);

  const executeCode = async () => {
    try {
      setStatus('executing');
      setResult({ previewUrl: '', logs: '' });
      
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      
      const data = await response.json();
      if (data.jobId) {
        setJobId(data.jobId);
        startPolling(data.jobId);
      } else {
        throw new Error('No jobId received');
      }
    } catch (error) {
      console.error('Execution failed:', error);
      setStatus('error');
      setResult(prev => ({ ...prev, logs: error.message }));
    }
  };

  const startPolling = (id) => {
    if (pollingInterval.current) clearInterval(pollingInterval.current);
    
    pollingInterval.current = setInterval(async () => {
      try {
        const response = await fetch(`/api/result/${id}`);
        const data = await response.json();
        
        if (data.status === 'completed') {
          clearInterval(pollingInterval.current);
          setResult({
            previewUrl: data.result.previewUrl,
            logs: data.result.logs
          });
          setStatus('completed');
        } else if (data.status === 'failed') {
          clearInterval(pollingInterval.current);
          setStatus('error');
          setResult(prev => ({ ...prev, logs: data.result?.logs || 'Execution failed' }));
        }
      } catch (error) {
        console.error('Polling failed:', error);
        clearInterval(pollingInterval.current);
        setStatus('error');
      }
    }, 2000);
  };

  useEffect(() => {
    return () => {
      if (pollingInterval.current) clearInterval(pollingInterval.current);
    };
  }, []);

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navbar */}
      <header style={{ 
        height: '56px', 
        background: 'var(--bg-header)', 
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 20px',
        justifyContent: 'space-between',
        zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            background: 'var(--accent-primary)', 
            padding: '6px', 
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Cpu size={20} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: '16px', fontWeight: 600, letterSpacing: '-0.02em' }}>React Sandbox</h1>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Instant React Environments</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button 
            onClick={executeCode}
            disabled={status === 'executing'}
            style={{ 
              background: status === 'executing' ? 'transparent' : 'var(--accent-primary)',
              color: 'white',
              padding: '8px 16px',
              fontSize: '13px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              border: status === 'executing' ? '1px solid var(--border-color)' : 'none',
              boxShadow: status === 'executing' ? 'none' : '0 4px 12px rgba(59, 130, 246, 0.3)'
            }}
          >
            {status === 'executing' ? (
              <><Square size={14} fill="white" /> Stop</>
            ) : (
              <><Play size={14} fill="white" /> Run</>
            )}
          </button>
          <div style={{ width: '1px', height: '24px', background: 'var(--border-color)' }} />
          <button style={{ background: 'none', color: 'var(--text-secondary)', padding: '8px' }}><Share2 size={18} /></button>
          <button style={{ background: 'none', color: 'var(--text-secondary)', padding: '8px' }}><Settings size={18} /></button>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Sidebar */}
        <aside style={{ 
          width: '50px', 
          background: 'var(--bg-sidebar)', 
          borderRight: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '20px 0',
          gap: '24px'
        }}>
          <Layers size={20} color="var(--accent-primary)" />
          <div style={{ width: '20px', height: '1px', background: 'var(--border-color)' }} />
          {/* Add more icons if needed */}
        </aside>

        {/* Editor & Preview Split */}
        <div style={{ flex: 1, display: 'flex' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <CodeEditor code={code} onChange={setCode} />
          </div>
          <div style={{ width: '50%' }}>
            <PreviewPanel 
              previewUrl={result.previewUrl} 
              logs={result.logs} 
              status={status} 
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
