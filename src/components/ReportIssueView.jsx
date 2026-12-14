import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Send,
  ShieldAlert,
  Sparkles,
  ThumbsUp,
  Wrench,
  X,
} from 'lucide-react';
import { CAMPUS_BUILDINGS, ISSUE_CATEGORIES } from '../data/seedData';
import { analyzeComplaint } from '../services/aiEngine';
import { getPriorityBadgeClass, getStatusBadgeClass } from '../utils/formatters';

export default function ReportIssueView({
  user,
  tickets,
  initialDraft,
  onClearDraft,
  onCreateTicket,
  onUpvoteTicket,
  onSelectTicket,
  onDeflectIssue,
}) {
  const [title, setTitle] = useState(initialDraft?.title || '');
  const [building, setBuilding] = useState(initialDraft?.building || user.location || CAMPUS_BUILDINGS[0]);
  const [room, setRoom] = useState('');
  const [category, setCategory] = useState(initialDraft?.category || 'IT & Wi-Fi');
  const [priority, setPriority] = useState(initialDraft?.priority || 'Medium');
  const [description, setDescription] = useState(initialDraft?.description || '');
  const [autoSyncAI, setAutoSyncAI] = useState(true);
  const [attachment, setAttachment] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialDraft) {
      setTitle(initialDraft.title || '');
      setDescription(initialDraft.description || '');
      if (initialDraft.category) setCategory(initialDraft.category);
      if (initialDraft.priority) setPriority(initialDraft.priority);
      if (initialDraft.building) setBuilding(initialDraft.building);
      onClearDraft?.();
    }
  }, [initialDraft, onClearDraft]);

  const aiInsight = useMemo(
    () =>
      analyzeComplaint({
        title,
        description,
        building,
        existingTickets: tickets,
      }),
    [title, description, building, tickets]
  );

  useEffect(() => {
    if (autoSyncAI && aiInsight.ready) {
      setCategory(aiInsight.category);
      setPriority(aiInsight.priority);
    }
  }, [autoSyncAI, aiInsight.ready, aiInsight.category, aiInsight.priority]);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 450 * 1024) {
      setError('Please choose an image under 450 KB so it saves cleanly in browser LocalStorage.');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      setAttachment({ name: file.name, dataUrl: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (title.trim().length < 5 || description.trim().length < 10) {
      setError('Please enter a clear issue title (5+ chars) and description (10+ chars).');
      return;
    }
    setError('');

    const categoryMeta = ISSUE_CATEGORIES.find((c) => c.id === category) || ISSUE_CATEGORIES[0];

    onCreateTicket({
      title: title.trim(),
      description: description.trim(),
      building,
      room: room.trim() || 'General Area',
      category,
      priority,
      department: categoryMeta.dept,
      slaTargetHours: aiInsight.ready ? aiInsight.slaHours : categoryMeta.slaHours,
      aiConfidence: aiInsight.ready ? aiInsight.confidence : 82,
      aiSummary: aiInsight.ready
        ? aiInsight.summary
        : `Submitted under ${category} and routed to ${categoryMeta.dept}.`,
      attachment,
    });
  };

  return (
    <div className="split-grid animate-enter">
      {/* Left: Smart Intake Form */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Send size={18} color="#2563eb" />
            <span>Submit Campus Problem Ticket</span>
          </div>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              fontSize: '0.78rem',
              fontWeight: 600,
              color: '#1d4ed8',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={autoSyncAI}
              onChange={(e) => setAutoSyncAI(e.target.checked)}
            />
            <span>AI Auto-Classify</span>
          </label>
        </div>

        <form className="card-body" onSubmit={handleSubmit}>
          {error && (
            <div
              style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#dc2626',
                padding: '10px 14px',
                borderRadius: '10px',
                fontSize: '0.84rem',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="issue-title">
              Problem Summary *
            </label>
            <input
              id="issue-title"
              className="form-control"
              placeholder="e.g., Eduroam Wi-Fi dropping during lab in Block B"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="issue-building">
                Campus Building *
              </label>
              <select
                id="issue-building"
                className="form-control"
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
              >
                {CAMPUS_BUILDINGS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="issue-room">
                Floor / Room / Zone
              </label>
              <input
                id="issue-room"
                className="form-control"
                placeholder="e.g., 3rd Floor, Room B-302"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="issue-category">
                Category
              </label>
              <select
                id="issue-category"
                className="form-control"
                value={category}
                onChange={(e) => {
                  setAutoSyncAI(false);
                  setCategory(e.target.value);
                }}
              >
                {ISSUE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="issue-priority">
                Severity / Urgency
              </label>
              <select
                id="issue-priority"
                className="form-control"
                value={priority}
                onChange={(e) => {
                  setAutoSyncAI(false);
                  setPriority(e.target.value);
                }}
              >
                <option value="Low">Low — Minor / Cosmetic</option>
                <option value="Medium">Medium — Standard Issue</option>
                <option value="High">High — Disrupts Classes/Work</option>
                <option value="Critical">Critical — Safety / Outage</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="issue-description">
              Detailed Description *
            </label>
            <textarea
              id="issue-description"
              className="form-control"
              placeholder="Describe what happened, how long it's been occurring, and any equipment/asset IDs..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Photo Evidence (Optional, stored locally)</label>
            {!attachment ? (
              <label
                style={{
                  border: '1.5px dashed #cbd5e1',
                  borderRadius: '12px',
                  padding: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  color: '#475569',
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  background: '#f8fafc',
                }}
              >
                <ImagePlus size={18} color="#2563eb" />
                <span>Attach a photo or screenshot (&lt; 450 KB)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                />
              </label>
            ) : (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  background: '#f8fafc',
                }}
              >
                <img
                  src={attachment.dataUrl}
                  alt="Attachment preview"
                  style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: '8px' }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '0.83rem',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {attachment.name}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Ready to attach locally</div>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  onClick={() => setAttachment(null)}
                  aria-label="Remove attachment"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setTitle('');
                setDescription('');
                setRoom('');
                setAttachment(null);
              }}
            >
              Clear Form
            </button>
            <button type="submit" className="btn btn-primary">
              <Send size={16} />
              <span>Submit Official Complaint</span>
            </button>
          </div>
        </form>
      </div>

      {/* Right: Live AI Triage Co-Pilot */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div className="ai-panel">
          <div className="ai-panel-header">
            <div className="ai-panel-title">
              <Sparkles size={18} color="#38bdf8" />
              <span>AI Triage Co-Pilot</span>
            </div>
            <span className="ai-chip">
              {aiInsight.ready ? `${aiInsight.confidence}% Confidence` : 'Standby'}
            </span>
          </div>

          <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {!aiInsight.ready ? (
              <div style={{ color: '#475569', fontSize: '0.86rem', lineHeight: 1.55 }}>
                Start typing your campus problem on the left. Our client-side AI engine will instantly:
                <ul style={{ margin: '10px 0 0', paddingLeft: '18px', display: 'grid', gap: '6px' }}>
                  <li>Predict department routing &amp; SLA target</li>
                  <li>Assess severity &amp; safety escalation needs</li>
                  <li>Suggest instant self-help fixes before filing</li>
                  <li>Scan active campus tickets to avoid duplicates</li>
                </ul>
              </div>
            ) : (
              <>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '10px',
                  }}
                >
                  <div
                    style={{
                      background: '#ffffff',
                      border: '1px solid #dbeafe',
                      borderRadius: '12px',
                      padding: '11px 13px',
                    }}
                  >
                    <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                      ROUTED DEPARTMENT
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0a1628', marginTop: '3px' }}>
                      {aiInsight.department}
                    </div>
                  </div>
                  <div
                    style={{
                      background: '#ffffff',
                      border: '1px solid #dbeafe',
                      borderRadius: '12px',
                      padding: '11px 13px',
                    }}
                  >
                    <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                      TARGET SLA &amp; SEVERITY
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                      <span className={getPriorityBadgeClass(aiInsight.priority)}>{aiInsight.priority}</span>
                      <span className="mono" style={{ fontSize: '0.8rem', fontWeight: 700, color: '#1d4ed8' }}>
                        ≤ {aiInsight.slaHours}h
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    fontSize: '0.81rem',
                    color: '#334155',
                    background: '#eff6ff',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: '1px solid #bfdbfe',
                  }}
                >
                  <strong>AI Assessment:</strong> {aiInsight.priorityReason}
                </div>

                {/* Self-help suggestions */}
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                      fontSize: '0.83rem',
                      fontWeight: 700,
                      color: '#0a1628',
                      marginBottom: '8px',
                    }}
                  >
                    <Wrench size={15} color="#2563eb" />
                    <span>Recommended Quick Fixes</span>
                  </div>
                  <ol
                    style={{
                      margin: 0,
                      paddingLeft: '18px',
                      fontSize: '0.82rem',
                      color: '#334155',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    {aiInsight.tips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ol>
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    style={{ marginTop: '12px', width: '100%' }}
                    onClick={() => {
                      onDeflectIssue();
                      setTitle('');
                      setDescription('');
                    }}
                  >
                    <CheckCircle2 size={15} />
                    <span>These Steps Solved My Issue!</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Similar Ticket Duplicate Detector */}
        {aiInsight.similarTickets.length > 0 && (
          <div className="card" style={{ borderColor: '#fde68a', background: '#fffdf5' }}>
            <div className="card-header" style={{ borderBottomColor: '#fef3c7' }}>
              <div className="card-title" style={{ color: '#92400e', fontSize: '0.92rem' }}>
                <ShieldAlert size={17} color="#d97706" />
                <span>Similar Active Issues Detected</span>
              </div>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <p style={{ fontSize: '0.8rem', color: '#78350f' }}>
                Save time by upvoting an open issue already being worked on instead of creating a duplicate:
              </p>
              {aiInsight.similarTickets.map((t) => (
                <div
                  key={t.id}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #fde68a',
                    borderRadius: '10px',
                    padding: '10px 12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1d4ed8' }}>
                      {t.id}
                    </span>
                    <span className={getStatusBadgeClass(t.status)}>{t.status}</span>
                  </div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#0f172a' }}>{t.title}</div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '2px' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onUpvoteTicket(t.id)}
                    >
                      <ThumbsUp size={13} />
                      <span>Upvote ({t.upvotes})</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => onSelectTicket(t.id)}
                    >
                      Inspect Thread
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
