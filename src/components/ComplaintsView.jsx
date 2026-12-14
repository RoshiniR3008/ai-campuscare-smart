import { useMemo, useState } from 'react';
import {
  Download,
  Filter,
  LayoutGrid,
  List,
  MapPin,
  MessageSquare,
  Search,
  ThumbsUp,
} from 'lucide-react';
import { ISSUE_CATEGORIES } from '../data/seedData';
import { exportTicketsCsv } from '../services/storage';
import { formatRelativeTime, getPriorityBadgeClass, getStatusBadgeClass } from '../utils/formatters';

const STATUS_FILTERS = ['All', 'Open', 'AI Triaged', 'In Progress', 'Resolved'];

export default function ComplaintsView({
  user,
  tickets,
  onSelectTicket,
  onUpvoteTicket,
  onNavigate,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [scope, setScope] = useState('all');
  const [viewMode, setViewMode] = useState('table');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (scope === 'mine' && t.reporterId !== user.id) return false;
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.building.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });
  }, [tickets, scope, statusFilter, categoryFilter, search, user.id]);

  return (
    <div className="animate-enter" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Filter & Controls Toolbar */}
      <div className="card">
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 260px' }}>
              <Search
                size={16}
                color="#64748b"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                className="form-control"
                style={{ paddingLeft: '36px' }}
                placeholder="Search by ticket ID (CC-1048), building, keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Filter size={15} color="#64748b" />
              <select
                className="form-control"
                style={{ width: 'auto', minWidth: '175px' }}
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="All">All Categories</option>
                {ISSUE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div
              style={{
                display: 'inline-flex',
                background: '#f1f5f9',
                padding: '3px',
                borderRadius: '10px',
              }}
            >
              <button
                type="button"
                className={`btn btn-sm ${scope === 'all' ? 'btn-navy' : 'btn-ghost'}`}
                onClick={() => setScope('all')}
              >
                All Campus
              </button>
              <button
                type="button"
                className={`btn btn-sm ${scope === 'mine' ? 'btn-navy' : 'btn-ghost'}`}
                onClick={() => setScope('mine')}
              >
                My Tickets
              </button>
            </div>

            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                className={`btn btn-icon ${viewMode === 'table' ? 'btn-navy' : 'btn-outline'}`}
                onClick={() => setViewMode('table')}
                title="Table View"
                aria-label="Table View"
              >
                <List size={16} />
              </button>
              <button
                type="button"
                className={`btn btn-icon ${viewMode === 'cards' ? 'btn-navy' : 'btn-outline'}`}
                onClick={() => setViewMode('cards')}
                title="Card Grid View"
                aria-label="Card Grid View"
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => exportTicketsCsv(filtered)}
              >
                <Download size={14} />
                <span>CSV</span>
              </button>
            </div>
          </div>

          {/* Status Filter Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            {STATUS_FILTERS.map((st) => {
              const count =
                st === 'All'
                  ? tickets.length
                  : tickets.filter((t) => t.status === st).length;
              return (
                <button
                  key={st}
                  type="button"
                  className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setStatusFilter(st)}
                >
                  <span>{st}</span>
                  <span
                    className="mono"
                    style={{
                      opacity: 0.85,
                      fontSize: '0.72rem',
                    }}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: '44px 20px' }}>
            <h3 style={{ marginBottom: '6px' }}>No matching complaints found</h3>
            <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '16px' }}>
              Try clearing your filters or submit a new campus problem ticket.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('report')}>
              Report New Problem
            </button>
          </div>
        </div>
      ) : viewMode === 'table' ? (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Problem &amp; Location</th>
                  <th>Category / Dept</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Messages</th>
                  <th>Upvotes</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((ticket) => {
                  const upvoted = (ticket.upvotedBy || []).includes(user.id);
                  return (
                    <tr key={ticket.id} onClick={() => onSelectTicket(ticket.id)}>
                      <td>
                        <span className="mono" style={{ fontWeight: 700, color: '#1d4ed8' }}>
                          {ticket.id}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: '#0f172a', marginBottom: '2px' }}>
                          {ticket.title}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: '#64748b', display: 'flex', gap: '5px', alignItems: 'center' }}>
                          <MapPin size={12} />
                          <span>
                            {ticket.building}
                            {ticket.room ? ` • ${ticket.room}` : ''}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{ticket.category}</div>
                        <div style={{ fontSize: '0.73rem', color: '#64748b' }}>{ticket.department}</div>
                      </td>
                      <td>
                        <span className={getPriorityBadgeClass(ticket.priority)}>{ticket.priority}</span>
                      </td>
                      <td>
                        <span className={getStatusBadgeClass(ticket.status)}>{ticket.status}</span>
                      </td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem', color: '#475569' }}>
                          <MessageSquare size={14} />
                          {(ticket.messages || []).length}
                        </span>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className={`btn btn-sm ${upvoted ? 'btn-primary' : 'btn-outline'}`}
                          onClick={() => onUpvoteTicket(ticket.id)}
                        >
                          <ThumbsUp size={13} />
                          <span>{ticket.upvotes}</span>
                        </button>
                      </td>
                      <td style={{ fontSize: '0.79rem', color: '#64748b' }}>
                        {formatRelativeTime(ticket.updatedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
            gap: '16px',
          }}
        >
          {filtered.map((ticket) => {
            const upvoted = (ticket.upvotedBy || []).includes(user.id);
            return (
              <div
                key={ticket.id}
                className="card card-hover"
                style={{ padding: '18px', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '12px' }}
                onClick={() => onSelectTicket(ticket.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span className="mono" style={{ fontWeight: 700, fontSize: '0.82rem', color: '#1d4ed8' }}>
                    {ticket.id}
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <span className={getPriorityBadgeClass(ticket.priority)}>{ticket.priority}</span>
                    <span className={getStatusBadgeClass(ticket.status)}>{ticket.status}</span>
                  </div>
                </div>

                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.96rem', color: '#0a1628', marginBottom: '5px' }}>
                    {ticket.title}
                  </div>
                  <p
                    style={{
                      fontSize: '0.82rem',
                      color: '#475569',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {ticket.description}
                  </p>
                </div>

                <div style={{ fontSize: '0.76rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <MapPin size={13} />
                  <span>
                    {ticket.building} • {ticket.room}
                  </span>
                </div>

                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: '10px',
                    borderTop: '1px solid #f1f5f9',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    By {ticket.reporterName} • {formatRelativeTime(ticket.updatedAt)}
                  </span>
                  <button
                    type="button"
                    className={`btn btn-sm ${upvoted ? 'btn-primary' : 'btn-outline'}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpvoteTicket(ticket.id);
                    }}
                  >
                    <ThumbsUp size={13} />
                    <span>{ticket.upvotes}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
