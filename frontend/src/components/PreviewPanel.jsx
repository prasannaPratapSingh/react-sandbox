import React, { useState } from 'react';
import { Terminal, ExternalLink, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';

const PreviewPanel = ({ previewUrl, logs, status }) => {
  const [showLogs, setShowLogs] = useState(false);

  return (
    <div className="preview-container" style={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      background: '#0e0e10',
      borderLeft: '1px solid var(--border-color)'
    }}>
      {/* Header */}
      <div style={{ 
        padding: '12px 20px', 
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'var(--bg-header)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ 
            width: '8px', 
            height: '8px', 
            borderRadius: '50%', 
            background: status === 'completed' ? 'var(--success)' : status === 'executing' ? 'var(--warning)' : '#333'
          }} />
          <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
            {status === 'completed' ? 'Live Preview' : status === 'executing' ? 'Building...' : 'Ready'}
          </span>
        </div>
        {previewUrl && (
          <a 
            href={previewUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}
          >
            <ExternalLink size={16} />
          </a>
        )}
      </div>

      {/* Main Preview */}
      <div style={{ flex: 1, position: 'relative', background: '#fff' }}>
        {status === 'executing' && (
          <div style={{ 
            position: 'absolute', 
            inset: 0, 
            display: 'flex', 
            flexDirection: 'column',
            alignItems: 'center', 
            justifyContent: 'center',
            background: 'rgba(10, 10, 11, 0.8)',
            backdropFilter: 'blur(4px)',
            zIndex: 10,
            color: 'white'
          }}>
            <Loader2 className="animate-spin" size={32} />
            <p style={{ marginTop: '12px', fontSize: '14px' }}>Compiling your code...</p>
          </div>
        )}
        
        {previewUrl ? (
          <iframe 
            src={previewUrl} 
            style={{ width: '100%', height: '100%', border: 'none' }}
            title="Preview"
          />
        ) : (
          <div style={{ 
            height: '100%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: 'var(--text-secondary)',
            fontSize: '14px',
            background: 'var(--bg-main)'
          }}>
            {status === 'idle' ? 'Run the code to see preview' : 'Waiting for preview URL...'}
          </div>
        )}
      </div>

      {/* Logs Section */}
      <div style={{ 
        borderTop: '1px solid var(--border-color)',
        background: 'var(--bg-sidebar)',
        maxHeight: showLogs ? '40%' : '40px',
        transition: 'all 0.3s ease',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <button 
          onClick={() => setShowLogs(!showLogs)}
          style={{ 
            padding: '10px 20px', 
            background: 'none', 
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            textAlign: 'left',
            fontSize: '12px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Terminal size={14} />
            Build Logs
          </div>
          {showLogs ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
        
        {showLogs && (
          <div style={{ 
            padding: '0 20px 20px', 
            overflowY: 'auto', 
            fontSize: '12px', 
            fontFamily: "'JetBrains Mono', monospace",
            color: '#d4d4d8',
            whiteSpace: 'pre-wrap'
          }}>
            {logs || 'No logs yet...'}
          </div>
        )}
      </div>
    </div>
  );
};

export default PreviewPanel;
