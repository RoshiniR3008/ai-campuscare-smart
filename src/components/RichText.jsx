import React from 'react';

/**
 * Safely renders multi-line text with **bold** and `inline code` segments.
 */
export default function RichText({ text = '' }) {
  const lines = String(text).split('\n');

  const renderInline = (line) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={idx}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={idx}
            className="mono"
            style={{
              background: 'rgba(37, 99, 235, 0.1)',
              color: '#1d4ed8',
              padding: '1px 6px',
              borderRadius: '6px',
              fontSize: '0.84em',
              fontWeight: 600,
            }}
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      {lines.map((line, i) =>
        line.trim() === '' ? (
          <div key={i} style={{ height: '4px' }} />
        ) : (
          <div key={i}>{renderInline(line)}</div>
        )
      )}
    </div>
  );
}
