import { Building2, CheckCircle2, Clock, Download, ShieldCheck, Zap } from 'lucide-react';
import { ISSUE_CATEGORIES } from '../data/seedData';
import { exportTicketsCsv } from '../services/storage';

export default function AnalyticsView({ tickets, deflections }) {
  const total = tickets.length;
  const resolved = tickets.filter((t) => t.status === 'Resolved').length;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  const rated = tickets.filter((t) => typeof t.rating === 'number');
  const avgRating =
    rated.length > 0
      ? (rated.reduce((s, t) => s + t.rating, 0) / rated.length).toFixed(1)
      : '4.9';

  // Department workload
  const deptCounts = ISSUE_CATEGORIES.map((cat) => {
    const items = tickets.filter((t) => t.category === cat.id);
    const active = items.filter((t) => t.status !== 'Resolved').length;
    return {
      ...cat,
      total: items.length,
      active,
      resolved: items.length - active,
    };
  }).sort((a, b) => b.total - a.total);

  // Building hotspots
  const buildingMap = tickets.reduce((acc, t) => {
    if (!acc[t.building]) acc[t.building] = { total: 0, upvotes: 0, open: 0 };
    acc[t.building].total += 1;
    acc[t.building].upvotes += t.upvotes || 0;
    if (t.status !== 'Resolved') acc[t.building].open += 1;
    return acc;
  }, {});
  const hotspots = Object.entries(buildingMap)
    .sort((a, b) => b[1].total + b[1].open - (a[1].total + a[1].open))
    .slice(0, 6);

  return (
    <div className="animate-enter" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <div className="kpi-icon blue">
              <Zap size={20} />
            </div>
            <span className="kpi-trend info">Simulated AI</span>
          </div>
          <div>
            <div className="kpi-value">&lt; 1.2s</div>
            <div className="kpi-label">Avg AI Auto-Triage Time</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <div className="kpi-icon green">
              <CheckCircle2 size={20} />
            </div>
            <span className="kpi-trend up">{resolved}/{total} Closed</span>
          </div>
          <div>
            <div className="kpi-value">{resolutionRate}%</div>
            <div className="kpi-label">Ticket Closure Rate</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <div className="kpi-icon sky">
              <ShieldCheck size={20} />
            </div>
            <span className="kpi-trend up">Self-Service</span>
          </div>
          <div>
            <div className="kpi-value">{deflections}</div>
            <div className="kpi-label">Tickets Deflected by AI</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <div className="kpi-icon amber">
              <Clock size={20} />
            </div>
            <span className="kpi-trend up">{rated.length} Reviews</span>
          </div>
          <div>
            <div className="kpi-value">{avgRating} ★</div>
            <div className="kpi-label">Campus Satisfaction Score</div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Department Performance */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <span>Department Routing &amp; SLA Targets</span>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => exportTicketsCsv(tickets)}>
              <Download size={14} />
              <span>Export CSV</span>
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Category</th>
                  <th>SLA Target</th>
                  <th>Active</th>
                  <th>Resolved</th>
                </tr>
              </thead>
              <tbody>
                {deptCounts.map((d) => (
                  <tr key={d.id} style={{ cursor: 'default' }}>
                    <td style={{ fontWeight: 600, color: '#0a1628' }}>{d.dept}</td>
                    <td style={{ color: '#475569' }}>{d.label}</td>
                    <td>
                      <span className="mono" style={{ fontWeight: 700, color: '#2563eb' }}>
                        ≤ {d.slaHours}h
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-progress">{d.active}</span>
                    </td>
                    <td>
                      <span className="badge badge-resolved">{d.resolved}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Building Hotspots */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Building2 size={18} color="#2563eb" />
              <span>Campus Building Hotspots</span>
            </div>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {hotspots.map(([building, stats]) => (
              <div
                key={building}
                style={{
                  padding: '12px 14px',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.86rem', color: '#0a1628' }}>{building}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                    {stats.upvotes} total affected student/faculty upvotes
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div className="mono" style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1d4ed8' }}>
                    {stats.total} total
                  </div>
                  <div style={{ fontSize: '0.73rem', color: stats.open > 0 ? '#d97706' : '#059669', fontWeight: 600 }}>
                    {stats.open} active
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
