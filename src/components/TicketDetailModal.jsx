import { useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Clock,
  MapPin,
  Send,
  Sparkles,
  Star,
  ThumbsUp,
  User,
  X,
} from 'lucide-react';
import { suggestAdminReply } from '../services/aiEngine';
import { formatRelativeTime, getPriorityBadgeClass, getStatusBadgeClass } from '../utils/formatters';

const LIFECYCLE_STAGES = ['Open', 'AI Triaged', 'In Progress', 'Resolved'];

export default function TicketDetailModal({
  ticket,
  user,
  onClose,
  onUpdateTicket,
  onAddMessage,
  onUpvoteTicket,
}) {
  const [reply, setReply] = useState('');
  const [assigneeInput, setAssigneeInput] = useState(ticket.assignee || '');

  const stageIndex = Math.max(0, LIFECYCLE_STAGES.indexOf(ticket.status));
  const canManage = user.role === 'admin' || user.role === 'faculty';
  const upvoted = (ticket.upvotedBy || []).includes(user.id);

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    onAddMessage(ticket.id, reply.trim());
    setReply('');
  };

  const handleApplyAiDraft = () => {
    setReply(suggestAdminReply(ticket));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
              <span
                className="mono"
                style={{
                  background: 'rgba(56, 189, 248, 0.2)',
                  color: '#38bdf8',
                  padding: '2px 9px',
                  borderRadius: '999px',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                }}
              >
                {ticket.id}
              </span>
              <span className={getPriorityBadgeClass(ticket.priority)}>{ticket.priority}</span>
              <span className={getStatusBadgeClass(ticket.status)}>{ticket.status}</span>
            </div>
            <h2 style={{ color: '#ffffff', fontSize: '1.16rem', fontWeight: 700 }}>{ticket.title}</h2>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginTop: '6px', fontSize: '0.79rem', color: '#cbd5e1' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <MapPin size={13} /> {ticket.building} ({ticket.room || 'General'})
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <User size={13} /> {ticket.reporterName} ({ticket.reporterRole})
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Clock size={13} /> Reported {formatRelativeTime(ticket.createdAt)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              background: 'rgba(255,255,255,0.12)',
              border: 'none',
              color: '#fff',
              width: 34,
              height: 34,
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Visual 4-Step Lifecycle */}
          <div className="timeline-steps">
            {LIFECYCLE_STAGES.map((stage, idx) => {
              const isDone = idx < stageIndex || (idx === 3 && ticket.status === 'Resolved');
              const isCurrent = idx === stageIndex && ticket.status !== 'Resolved';
              return (
                <div
                  key={stage}
                  className={`timeline-step ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''}`}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 700 }}>
                    <CheckCircle2
                      size={14}
                      color={isDone ? '#2563eb' : isCurrent ? '#0ea5e9' : '#94a3b8'}
                    />
                    <span style={{ color: isDone || isCurrent ? '#0a1628' : '#64748b' }}>{stage}</span>
                  </div>
                  <div style={{ fontSize: '0.71rem', color: '#64748b', marginTop: '3px' }}>
                    {idx === 0 && 'Logged in portal'}
                    {idx === 1 && 'Routed by AI'}
                    {idx === 2 && 'Team dispatched'}
                    {idx === 3 && 'Verified fixed'}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Description + AI Summary */}
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '14px 16px',
              marginBottom: '16px',
            }}
          >
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748b', marginBottom: '5px' }}>
              PROBLEM DETAILS • {ticket.category.toUpperCase()} ({ticket.department})
            </div>
            <p style={{ fontSize: '0.9rem', color: '#0f172a', lineHeight: 1.55 }}>{ticket.description}</p>
            {ticket.attachment?.dataUrl && (
              <div style={{ marginTop: '12px' }}>
                <img
                  src={ticket.attachment.dataUrl}
                  alt={ticket.attachment.name}
                  style={{ maxHeight: '180px', borderRadius: '10px', border: '1px solid #cbd5e1' }}
                />
              </div>
            )}
          </div>

          {ticket.aiSummary && (
            <div
              style={{
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                borderRadius: '12px',
                padding: '12px 15px',
                marginBottom: '18px',
                display: 'flex',
                gap: '10px',
                alignItems: 'flex-start',
                fontSize: '0.84rem',
                color: '#1e3a8a',
              }}
            >
              <Sparkles size={17} color="#2563eb" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>AI Triage Note ({ticket.aiConfidence || 90}% confidence):</strong> {ticket.aiSummary}
              </div>
            </div>
          )}

          {/* Management Controls (Admin & Faculty) or Upvote/Feedback */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 14px',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              marginBottom: '18px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn btn-sm ${upvoted ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => onUpvoteTicket(ticket.id)}
              >
                <ThumbsUp size={14} />
                <span>{upvoted ? 'Upvoted' : "I'm affected too"} ({ticket.upvotes})</span>
              </button>

              {ticket.status === 'Resolved' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginLeft: '6px' }}>
                  <span style={{ fontSize: '0.78rem', color: '#475569', fontWeight: 600 }}>Rate fix:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => onUpdateTicket(ticket.id, { rating: star })}
                      aria-label={`Rate ${star} stars`}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        padding: '2px',
                        color: (ticket.rating || 0) >= star ? '#f59e0b' : '#cbd5e1',
                      }}
                    >
                      <Star size={16} fill={(ticket.rating || 0) >= star ? '#f59e0b' : 'none'} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {canManage && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <select
                  aria-label="Update ticket status"
                  className="form-control"
                  style={{ width: 'auto', padding: '6px 10px', fontSize: '0.82rem' }}
                  value={ticket.status}
                  onChange={(e) => onUpdateTicket(ticket.id, { status: e.target.value })}
                >
                  {LIFECYCLE_STAGES.map((st) => (
                    <option key={st} value={st}>
                      Status: {st}
                    </option>
                  ))}
                </select>
                <input
                  className="form-control"
                  style={{ width: '180px', padding: '6px 10px', fontSize: '0.82rem' }}
                  placeholder="Assign technician..."
                  value={assigneeInput}
                  onChange={(e) => setAssigneeInput(e.target.value)}
                  onBlur={() => {
                    if (assigneeInput.trim() && assigneeInput !== ticket.assignee) {
                      onUpdateTicket(ticket.id, { assignee: assigneeInput.trim() });
                    }
                  }}
                />
              </div>
            )}
          </div>

          {/* Communication Thread */}
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '10px',
              }}
            >
              <h3 style={{ fontSize: '0.95rem', color: '#0a1628' }}>
                Campus Management &amp; Reporter Thread ({(ticket.messages || []).length})
              </h3>
              {canManage && (
                <button type="button" className="btn btn-outline btn-sm" onClick={handleApplyAiDraft}>
                  <Bot size={14} color="#2563eb" />
                  <span>AI Draft Reply</span>
                </button>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                maxHeight: '230px',
                overflowY: 'auto',
                padding: '12px',
                background: '#f8fafc',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                marginBottom: '12px',
              }}
            >
              {(ticket.messages || []).length === 0 ? (
                <div style={{ fontSize: '0.83rem', color: '#64748b', textAlign: 'center', padding: '16px 0' }}>
                  No messages yet. Post a follow-up question or update below.
                </div>
              ) : (
                ticket.messages.map((msg) => {
                  const isMine = msg.senderId === user.id;
                  const isAI = msg.senderId === 'ai-copilot';
                  return (
                    <div
                      key={msg.id}
                      style={{
                        background: isAI ? '#eff6ff' : isMine ? '#0a1628' : '#ffffff',
                        color: isMine ? '#ffffff' : '#0f172a',
                        border: isMine ? 'none' : '1px solid #e2e8f0',
                        borderRadius: '12px',
                        padding: '10px 13px',
                        alignSelf: isMine ? 'flex-end' : 'flex-start',
                        maxWidth: '88%',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          gap: '8px',
                          alignItems: 'center',
                          fontSize: '0.73rem',
                          opacity: 0.85,
                          marginBottom: '3px',
                          fontWeight: 600,
                        }}
                      >
                        <span>{msg.senderName}</span>
                        <span>• {msg.senderRole}</span>
                        <span>• {formatRelativeTime(msg.timestamp)}</span>
                      </div>
                      <div style={{ fontSize: '0.86rem', lineHeight: 1.45 }}>{msg.text}</div>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleSendReply} style={{ display: 'flex', gap: '10px' }}>
              <input
                className="form-control"
                placeholder={`Write a message as ${user.name} (${user.roleLabel})...`}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                <Send size={15} />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
