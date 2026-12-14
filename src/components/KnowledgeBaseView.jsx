import { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, PlusCircle, Search, Sparkles } from 'lucide-react';
import { KNOWLEDGE_BASE_ARTICLES } from '../data/seedData';

export default function KnowledgeBaseView({ onDeflectIssue, onCreateDraft }) {
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');

  const categories = ['All', ...new Set(KNOWLEDGE_BASE_ARTICLES.map((a) => a.category))];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return KNOWLEDGE_BASE_ARTICLES.filter((a) => {
      if (selectedCat !== 'All' && a.category !== selectedCat) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.steps.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [query, selectedCat]);

  return (
    <div className="animate-enter" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card">
        <div className="card-body" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 280px' }}>
            <Search
              size={16}
              color="#64748b"
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              className="form-control"
              style={{ paddingLeft: '36px' }}
              placeholder="Search self-help playbooks (eduroam, keycard, thermostat, shuttle)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className={`btn btn-sm ${selectedCat === c ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setSelectedCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '18px',
        }}
      >
        {filtered.map((article) => (
          <div key={article.id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BookOpen size={17} color="#2563eb" />
                <span className="badge badge-open">{article.category}</span>
              </div>
              <span
                className="mono"
                style={{ fontSize: '0.73rem', fontWeight: 700, color: '#059669', background: '#ecfdf5', padding: '3px 8px', borderRadius: '999px' }}
              >
                {article.deflectionRate} self-solved
              </span>
            </div>

            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
              <div>
                <h3 style={{ fontSize: '1.02rem', marginBottom: '5px', color: '#0a1628' }}>{article.title}</h3>
                <p style={{ fontSize: '0.84rem', color: '#475569' }}>{article.summary}</p>
              </div>

              <ol
                style={{
                  margin: 0,
                  paddingLeft: '18px',
                  fontSize: '0.82rem',
                  color: '#334155',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '7px',
                }}
              >
                {article.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: '12px',
                  borderTop: '1px solid #f1f5f9',
                  display: 'flex',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  className="btn btn-success btn-sm"
                  onClick={onDeflectIssue}
                >
                  <CheckCircle2 size={14} />
                  <span>Solved My Issue</span>
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    onCreateDraft({
                      title: `${article.category} issue: ${article.title}`,
                      category: article.category,
                      description: `Tried self-help steps from "${article.title}", but issue still persists.`,
                    })
                  }
                >
                  <PlusCircle size={14} />
                  <span>Still Need Ticket</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: '38px' }}>
            <Sparkles size={26} color="#2563eb" style={{ marginBottom: '8px' }} />
            <h3>No guides match &ldquo;{query}&rdquo;</h3>
            <p style={{ color: '#64748b', fontSize: '0.86rem', marginTop: '6px' }}>
              Try asking the AI Problem Solver directly or submit a new problem ticket.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
