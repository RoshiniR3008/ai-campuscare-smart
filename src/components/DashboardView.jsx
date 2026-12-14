import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Flame,
  MapPin,
  PlusCircle,
  Sparkles,
  ThumbsUp,
  TrendingUp,
} from 'lucide-react';
import { WEEKLY_TREND_DATA } from '../data/seedData';
import { formatRelativeTime, getPriorityBadgeClass, getStatusBadgeClass } from '../utils/formatters';

export default function DashboardView({
  user,
  tickets,
  deflections,
  onNavigate,
  onSelectTicket,
  onUpvoteTicket,
}) {
  const activeTickets = tickets.filter((t) => t.status !== 'Resolved');
  const resolvedTickets = tickets.filter((t) => t.status === 'Resolved');
  const criticalOrHigh = activeTickets.filter((t) => t.priority === 'Critical' || t.priority === 'High');
  const myTicketsCount = tickets.filter((t) => t.reporterId === user.id).length;

  // Category distribution for horizontal bars
  const categoryMap = tickets.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + 1;
    return acc;
  }, {});
  const categoryList = Object.entries(categoryMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const maxCategoryCount = Math.max(...categoryList.map((c) => c[1]), 1);

  const maxTrendValue = Math.max(...WEEKLY_TREND_DATA.map((d) => Math.max(d.reported, d.resolved)), 1);

  const recentPriority = [...tickets]
    .sort((a, b) => {
      const weight = { Critical: 4, High: 3, Medium: 2, Low: 1 };
      if (a.status === 'Resolved' && b.status !== 'Resolved') return 1;
      if (a.status !== 'Resolved' && b.status === 'Resolved') return -1;
      return (weight[b.priority] || 0) - (weight[a.priority] || 0);
    })
    .slice(0, 5);

  return (
    <div className="animate-enter">
      {/* Hero Command Card */}
      <section className="hero-banner">
        <div className="hero-grid">
          <div>
            <div className="hero-eyebrow">
              <span className="hero-pulse-dot" />
              <span>Campus Operations Live • {user.roleLabel} Portal</span>
            </div>
            <h1>Welcome back, {user.name.split(' ')[0]}</h1>
            <p>
              AI CampusCare continuously triages student &amp; faculty requests, prevents duplicate reports, and
              routes urgent issues straight to campus teams. You currently have{' '}
              <strong>{myTicketsCount}</strong> submitted tickets.
            </p>
          </div>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('report')}>
              <PlusCircle size={17} />
              <span>Report Campus Issue</span>
            </button>
            <button
              type="button"
              className="btn"
              style={{
                background: 'rgba(255,255,255,0.12)',
                color: '#fff',
                borderColor: 'rgba(255,255,255,0.24)',
              }}
              onClick={() => onNavigate('assistant')}
            >
              <Bot size={17} />
              <span>Launch AI Solver</span>
            </button>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <div className="kpi-icon blue">
              <Clock size={21} />
            </div>
            <span className="kpi-trend info">Live Queue</span>
          </div>
          <div>
            <div className="kpi-value">{activeTickets.length}</div>
            <div className="kpi-label">Active Campus Complaints</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <div className="kpi-icon amber">
              <Flame size={21} />
            </div>
            <span className="kpi-trend" style={{ background: '#fef2f2', color: '#dc2626' }}>
              Priority Watch
            </span>
          </div>
          <div>
            <div className="kpi-value">{criticalOrHigh.length}</div>
            <div className="kpi-label">Critical &amp; High Severity</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <div className="kpi-icon green">
              <CheckCircle2 size={21} />
            </div>
            <span className="kpi-trend up">94.8% SLA</span>
          </div>
          <div>
            <div className="kpi-value">{resolvedTickets.length}</div>
            <div className="kpi-label">Resolved Issues Logged</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <div className="kpi-icon sky">
              <Sparkles size={21} />
            </div>
            <span className="kpi-trend up">AI Self-Help</span>
          </div>
          <div>
            <div className="kpi-value">{deflections}</div>
            <div className="kpi-label">Issues Solved Before Ticket</div>
          </div>
        </div>
      </section>

      {/* Charts Row */}
      <section className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <TrendingUp size={18} color="#2563eb" />
              <span>Weekly Problem Intake vs. Resolution</span>
            </div>
            <div style={{ display: 'flex', gap: '14px', fontSize: '0.77rem', color: '#64748b' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: '#1e3a8a' }} />
                Reported
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: '#38bdf8' }} />
                Resolved
              </span>
            </div>
          </div>
          <div className="card-body">
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: '12px',
                alignItems: 'end',
                height: '190px',
                paddingTop: '14px',
              }}
            >
              {WEEKLY_TREND_DATA.map((item) => {
                const repPct = Math.round((item.reported / maxTrendValue) * 100);
                const resPct = Math.round((item.resolved / maxTrendValue) * 100);
                return (
                  <div
                    key={item.day}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      height: '100%',
                      justifyContent: 'flex-end',
                      gap: '8px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-end',
                        gap: '5px',
                        height: '145px',
                        width: '100%',
                        justifyContent: 'center',
                      }}
                    >
                      <div
                        title={`${item.reported} reported`}
                        style={{
                          width: '14px',
                          height: `${repPct}%`,
                          background: 'linear-gradient(180deg, #2563eb 0%, #0f213e 100%)',
                          borderRadius: '6px 6px 2px 2px',
                          transition: 'height 300ms ease',
                        }}
                      />
                      <div
                        title={`${item.resolved} resolved`}
                        style={{
                          width: '14px',
                          height: `${resPct}%`,
                          background: 'linear-gradient(180deg, #38bdf8 0%, #0ea5e9 100%)',
                          borderRadius: '6px 6px 2px 2px',
                          transition: 'height 300ms ease',
                        }}
                      />
                    </div>
                    <span style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600 }}>{item.day}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <AlertTriangle size={18} color="#2563eb" />
              <span>Top Campus Issue Categories</span>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('analytics')}
            >
              Details <ArrowRight size={14} />
            </button>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {categoryList.map(([cat, count]) => {
              const pct = Math.round((count / maxCategoryCount) * 100);
              return (
                <div key={cat}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.83rem',
                      marginBottom: '6px',
                      fontWeight: 600,
                    }}
                  >
                    <span style={{ color: '#0f172a' }}>{cat}</span>
                    <span className="mono" style={{ color: '#2563eb' }}>
                      {count}
                    </span>
                  </div>
                  <div
                    style={{
                      height: '8px',
                      background: '#f1f5f9',
                      borderRadius: '999px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, #1d4ed8 0%, #38bdf8 100%)',
                        borderRadius: '999px',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Priority Queue Table */}
      <section className="card">
        <div className="card-header">
          <div className="card-title">
            <Sparkles size={18} color="#2563eb" />
            <span>Priority Campus Issues &amp; AI Routing Queue</span>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onNavigate('complaints')}
          >
            View All ({tickets.length}) <ArrowRight size={14} />
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Issue &amp; Location</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Impact</th>
                <th>Updated</th>
              </tr>
            </thead>
            <tbody>
              {recentPriority.map((ticket) => {
                const upvoted = (ticket.upvotedBy || []).includes(user.id);
                return (
                  <tr key={ticket.id} onClick={() => onSelectTicket(ticket.id)}>
                    <td>
                      <span className="mono" style={{ fontWeight: 700, color: '#1d4ed8' }}>
                        {ticket.id}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#0f172a', marginBottom: '2px' }}>{ticket.title}</div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: '0.76rem',
                          color: '#64748b',
                        }}
                      >
                        <MapPin size={12} />
                        <span>
                          {ticket.building}
                          {ticket.room ? ` • ${ticket.room}` : ''}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.82rem', fontWeight: 500, color: '#334155' }}>
                        {ticket.category}
                      </span>
                    </td>
                    <td>
                      <span className={getPriorityBadgeClass(ticket.priority)}>{ticket.priority}</span>
                    </td>
                    <td>
                      <span className={getStatusBadgeClass(ticket.status)}>{ticket.status}</span>
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className={`btn btn-sm ${upvoted ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => onUpvoteTicket(ticket.id)}
                        title="Upvote if this affects you too"
                      >
                        <ThumbsUp size={13} />
                        <span>{ticket.upvotes}</span>
                      </button>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      {formatRelativeTime(ticket.updatedAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
