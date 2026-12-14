import { Menu, Plus, Sparkles, UserCheck } from 'lucide-react';

const VIEW_META = {
  dashboard: {
    title: 'Campus Operations Overview',
    subtitle: 'Real-time problem resolution, AI triage intelligence, and campus health.',
  },
  report: {
    title: 'Report a Campus Problem',
    subtitle: 'AI co-pilot automatically classifies, checks duplicates, and suggests instant fixes.',
  },
  complaints: {
    title: 'Complaints & Resolution Tracker',
    subtitle: 'Track live ticket progress, upvote affected areas, and message campus management.',
  },
  assistant: {
    title: 'AI CampusCare Assistant',
    subtitle: '24/7 smart troubleshooting, ticket lookup, and guided issue creation.',
  },
  knowledge: {
    title: 'Campus Knowledge Base',
    subtitle: 'Verified self-service playbooks for Wi-Fi, dorms, labs, and campus transit.',
  },
  analytics: {
    title: 'Analytics & SLA Insights',
    subtitle: 'Department response metrics, building hotspots, and AI ticket deflection impact.',
  },
  settings: {
    title: 'Workspace Settings & Backup',
    subtitle: 'Manage LocalStorage persistence, export backups, and GitHub Pages deployment.',
  },
};

export default function Topbar({
  activeView,
  user,
  users,
  onSwitchUser,
  onOpenMobileMenu,
  onNavigate,
}) {
  const meta = VIEW_META[activeView] || VIEW_META.dashboard;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <div className="topbar-title-group">
          <div className="topbar-title">{meta.title}</div>
          <div className="topbar-subtitle">{meta.subtitle}</div>
        </div>
      </div>

      <div className="topbar-actions">
        <div className="role-switcher-select" title="Switch Demo Persona">
          <UserCheck size={15} color="#2563eb" />
          <span className="hide-xs" style={{ color: '#64748b', fontWeight: 500 }}>
            Persona:
          </span>
          <select
            aria-label="Switch active user persona"
            value={user.id}
            onChange={(e) => onSwitchUser(e.target.value)}
          >
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.roleLabel} — {u.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="btn btn-outline btn-sm hide-xs"
          onClick={() => onNavigate('assistant')}
        >
          <Sparkles size={15} color="#2563eb" />
          <span>AI Help</span>
        </button>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onNavigate('report')}
        >
          <Plus size={16} />
          <span>Report Issue</span>
        </button>
      </div>
    </header>
  );
}
