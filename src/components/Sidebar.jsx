import {
  BarChart3,
  BookOpen,
  Bot,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  Settings,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';

export default function Sidebar({
  activeView,
  onNavigate,
  user,
  openTicketCount,
  isOpen,
  onCloseMobile,
  onSignOut,
}) {
  const navGroups = [
    {
      label: 'Workspace',
      items: [
        { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
        { id: 'report', label: 'Report Problem', icon: PlusCircle },
        { id: 'complaints', label: 'Complaints Tracker', icon: ClipboardList, badge: openTicketCount },
      ],
    },
    {
      label: 'Intelligence & Self-Help',
      items: [
        { id: 'assistant', label: 'AI Problem Solver', icon: Bot },
        { id: 'knowledge', label: 'Knowledge Base', icon: BookOpen },
      ],
    },
    {
      label: 'Operations',
      items: [
        { id: 'analytics', label: 'Analytics & SLA', icon: BarChart3 },
        { id: 'settings', label: 'Settings & Data', icon: Settings },
      ],
    },
  ];

  const handleSelect = (id) => {
    onNavigate(id);
    onCloseMobile();
  };

  return (
    <>
      <div className={`sidebar-backdrop ${isOpen ? 'open' : ''}`} onClick={onCloseMobile} />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <div className="brand-logo">
            <ShieldCheck size={22} />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="brand-title">AI CampusCare</div>
            <div className="brand-subtitle">Smart Campus Solver</div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'transparent', color: '#fff' }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-scroll">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="nav-section-label">{group.label}</div>
              <div className="nav-list">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`nav-item ${active ? 'active' : ''}`}
                      onClick={() => handleSelect(item.id)}
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span className="nav-badge">{item.badge}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="sidebar-ai-card">
            <div className="sidebar-ai-title">
              <Sparkles size={15} color="#38bdf8" />
              <span>AI Triage Active</span>
            </div>
            <p className="sidebar-ai-text">
              Instant rule-based routing, duplicate detection, and 24/7 campus self-help — zero backend required.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ width: '100%' }}
              onClick={() => handleSelect('assistant')}
            >
              Ask AI Solver
            </button>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-avatar">{user.avatarInitials}</div>
            <div className="user-meta">
              <div className="user-name">{user.name}</div>
              <div className="user-role">{user.roleLabel}</div>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              title="Sign Out / Switch Account"
              aria-label="Sign Out"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#94a3b8',
                padding: '6px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
