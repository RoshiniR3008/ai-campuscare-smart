import { Database, Download, Globe, RotateCcw, ShieldCheck, Upload } from 'lucide-react';
import { CAMPUS_BUILDINGS } from '../data/seedData';
import { exportFullBackup } from '../services/storage';

export default function SettingsView({
  user,
  settings,
  onUpdateSettings,
  onResetDemo,
  onImportBackup,
}) {
  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        onImportBackup(parsed);
      } catch {
        alert('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="split-grid animate-enter">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <ShieldCheck size={18} color="#2563eb" />
              <span>Workspace &amp; AI Preferences</span>
            </div>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                padding: '12px 14px',
                borderRadius: '12px',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                fontSize: '0.85rem',
              }}
            >
              <strong>Signed in as:</strong> {user.name} ({user.roleLabel}) •{' '}
              <span style={{ color: '#64748b' }}>{user.email}</span>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Default Campus Building</label>
              <select
                className="form-control"
                value={settings.defaultBuilding}
                onChange={(e) => onUpdateSettings({ ...settings, defaultBuilding: e.target.value })}
              >
                {CAMPUS_BUILDINGS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.87rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.aiAutoTriage}
                onChange={(e) => onUpdateSettings({ ...settings, aiAutoTriage: e.target.checked })}
              />
              <span>Enable real-time AI auto-triage &amp; duplicate ticket scanning</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.87rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={(e) => onUpdateSettings({ ...settings, emailNotifications: e.target.checked })}
              />
              <span>Show live toast alerts for ticket status &amp; message updates</span>
            </label>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Database size={18} color="#2563eb" />
              <span>Browser LocalStorage Data Management</span>
            </div>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={{ fontSize: '0.85rem', color: '#475569' }}>
              All accounts, complaints, comments, and AI chat history are stored locally in your browser&apos;s{' '}
              <code>localStorage</code> with zero backend dependency.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={exportFullBackup}>
                <Download size={15} />
                <span>Export JSON Backup</span>
              </button>

              <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={15} />
                <span>Restore JSON Backup</span>
                <input type="file" accept="application/json" onChange={handleImport} style={{ display: 'none' }} />
              </label>

              <button type="button" className="btn btn-outline btn-sm" onClick={onResetDemo}>
                <RotateCcw size={15} />
                <span>Reset Demo Seed Data</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Globe size={18} color="#2563eb" />
            <span>Static Hosting &amp; GitHub Pages Ready</span>
          </div>
        </div>
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem', color: '#334155' }}>
          <p>
            AI CampusCare is built as a 100% static React + Vite bundle with relative asset paths (
            <code>base: &apos;./&apos;</code>) and zero server or paid API requirements.
          </p>
          <ol style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>
              Run <code>npm run build</code> to generate the static <code>dist/</code> folder.
            </li>
            <li>
              Push the repository to GitHub (the included <code>.github/workflows/deploy.yml</code> workflow
              automatically builds &amp; publishes <code>dist/</code> to GitHub Pages).
            </li>
            <li>
              Or deploy manually with <code>npx gh-pages -d dist</code> in one command.
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
