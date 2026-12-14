import { useState } from 'react';
import { ArrowRight, Bot, CheckCircle2, ShieldCheck, UserPlus } from 'lucide-react';
import { CAMPUS_BUILDINGS } from '../data/seedData';

export default function AuthScreen({ users, onLoginUser, onRegisterUser }) {
  const [mode, setMode] = useState('demo');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('student');
  const [location, setLocation] = useState(CAMPUS_BUILDINGS[0]);
  const [error, setError] = useState('');

  const handleRegister = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Please enter both your full name and campus email.');
      return;
    }
    setError('');
    onRegisterUser({
      name: name.trim(),
      email: email.trim(),
      role,
      location,
    });
  };

  return (
    <div className="auth-screen">
      <div className="auth-container animate-enter">
        <div className="auth-showcase">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '26px' }}>
              <div className="brand-logo">
                <ShieldCheck size={22} />
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem' }}>
                  AI CampusCare
                </div>
                <div style={{ fontSize: '0.78rem', color: '#38bdf8' }}>Smart Campus Problem Solver</div>
              </div>
            </div>

            <h1 style={{ color: '#fff', fontSize: '1.9rem', lineHeight: 1.2, marginBottom: '14px' }}>
              Centralized AI Campus Operations &amp; Issue Resolution
            </h1>
            <p style={{ color: '#cbd5e1', fontSize: '0.93rem', lineHeight: 1.6, marginBottom: '26px' }}>
              Built for students, faculty, and campus management. Report infrastructure issues in seconds,
              receive instant AI troubleshooting, and track every repair to completion.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.86rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle2 size={17} color="#38bdf8" />
                <span>Real-time AI categorization &amp; duplicate detection</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Bot size={17} color="#38bdf8" />
                <span>24/7 CampusCare AI problem solver with ticket drafting</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle2 size={17} color="#38bdf8" />
                <span>100% client-side persistence via LocalStorage</span>
              </div>
            </div>
          </div>

          <div style={{ fontSize: '0.77rem', color: '#94a3b8', marginTop: '30px' }}>
            Static SaaS Web App • Ready for GitHub Pages Deployment
          </div>
        </div>

        <div className="auth-form-pane">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', background: '#f1f5f9', padding: '4px', borderRadius: '12px' }}>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'demo' ? 'btn-navy' : 'btn-ghost'}`}
              style={{ flex: 1 }}
              onClick={() => setMode('demo')}
            >
              Quick Persona Access
            </button>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'register' ? 'btn-navy' : 'btn-ghost'}`}
              style={{ flex: 1 }}
              onClick={() => setMode('register')}
            >
              Create Account
            </button>
          </div>

          {mode === 'demo' ? (
            <div>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '6px', color: '#0a1628' }}>
                Choose a Campus Workspace
              </h2>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '18px' }}>
                Sign in instantly as a student, faculty member, or campus administrator.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
                {users.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    className="card card-hover"
                    style={{
                      padding: '14px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '13px',
                      textAlign: 'left',
                      width: '100%',
                    }}
                    onClick={() => onLoginUser(u.id)}
                  >
                    <div className="user-avatar" style={{ width: 42, height: 42 }}>
                      {u.avatarInitials}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, color: '#0a1628', fontSize: '0.94rem' }}>{u.name}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {u.roleLabel} • {u.department}
                      </div>
                    </div>
                    <ArrowRight size={17} color="#2563eb" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <form onSubmit={handleRegister}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '6px', color: '#0a1628' }}>
                Register Campus Profile
              </h2>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '18px' }}>
                Saved directly to your browser&apos;s LocalStorage.
              </p>

              {error && (
                <div style={{ color: '#dc2626', fontSize: '0.83rem', marginBottom: '12px' }}>{error}</div>
              )}

              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  className="form-control"
                  placeholder="e.g., Jordan Lee"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Campus Email</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="jordan.lee@campus.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="form-control" value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="admin">Campus Admin</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Primary Building</label>
                  <select className="form-control" value={location} onChange={(e) => setLocation(e.target.value)}>
                    {CAMPUS_BUILDINGS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '6px' }}>
                <UserPlus size={16} />
                <span>Enter AI CampusCare</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
