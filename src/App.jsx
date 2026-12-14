import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import AiAssistantView from './components/AiAssistantView';
import AnalyticsView from './components/AnalyticsView';
import AuthScreen from './components/AuthScreen';
import ComplaintsView from './components/ComplaintsView';
import DashboardView from './components/DashboardView';
import KnowledgeBaseView from './components/KnowledgeBaseView';
import ReportIssueView from './components/ReportIssueView';
import SettingsView from './components/SettingsView';
import Sidebar from './components/Sidebar';
import TicketDetailModal from './components/TicketDetailModal';
import Topbar from './components/Topbar';
import {
  getActiveUserId,
  incrementDeflections,
  initializeStore,
  loadChatHistory,
  loadDeflections,
  loadSettings,
  loadTickets,
  loadUsers,
  resetAllDemoData,
  saveChatHistory,
  saveSettings,
  saveTickets,
  saveUsers,
  setActiveUserId,
} from './services/storage';

initializeStore();

export default function App() {
  const [users, setUsers] = useState(() => loadUsers());
  const [activeUserId, setActiveUserIdState] = useState(() => getActiveUserId());
  const [tickets, setTickets] = useState(() => loadTickets());
  const [chatHistory, setChatHistory] = useState(() => loadChatHistory());
  const [settings, setSettings] = useState(() => loadSettings());
  const [deflections, setDeflections] = useState(() => loadDeflections());

  const [activeView, setActiveView] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [ticketDraft, setTicketDraft] = useState(null);
  const [toasts, setToasts] = useState([]);

  const activeUser = useMemo(
    () => users.find((u) => u.id === activeUserId) || null,
    [users, activeUserId]
  );

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) || null,
    [tickets, selectedTicketId]
  );

  const openTicketCount = useMemo(
    () => tickets.filter((t) => t.status !== 'Resolved').length,
    [tickets]
  );

  const pushToast = useCallback(
    (message) => {
      if (!settings.emailNotifications) return;
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    [settings.emailNotifications]
  );

  useEffect(() => {
    saveTickets(tickets);
  }, [tickets]);

  useEffect(() => {
    saveChatHistory(chatHistory);
  }, [chatHistory]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveUsers(users);
  }, [users]);

  const handleLoginUser = (userId) => {
    setActiveUserId(userId);
    setActiveUserIdState(userId);
    setActiveView('dashboard');
    const found = users.find((u) => u.id === userId);
    if (found) pushToast(`Switched workspace to ${found.name} (${found.roleLabel})`);
  };

  const handleSignOut = () => {
    setActiveUserId(null);
    setActiveUserIdState(null);
    setSelectedTicketId(null);
  };

  const handleRegisterUser = ({ name, email, role, location }) => {
    const roleMap = { student: 'Student', faculty: 'Faculty', admin: 'Campus Admin' };
    const initials = name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0].toUpperCase())
      .join('');

    const newUser = {
      id: `usr-${Date.now()}`,
      name,
      email,
      role,
      roleLabel: roleMap[role] || 'Student',
      department: location,
      location,
      avatarInitials: initials || 'CC',
    };

    const nextUsers = [...users, newUser];
    setUsers(nextUsers);
    setActiveUserId(newUser.id);
    setActiveUserIdState(newUser.id);
    setActiveView('dashboard');
    pushToast(`Welcome to AI CampusCare, ${newUser.name}!`);
  };

  const handleCreateTicket = (payload) => {
    if (!activeUser) return;
    const maxNum = tickets.reduce((max, t) => {
      const n = parseInt(String(t.id).replace(/\D/g, ''), 10);
      return Number.isFinite(n) && n > max ? n : max;
    }, 1048);

    const nowIso = new Date().toISOString();
    const newTicket = {
      id: `CC-${maxNum + 1}`,
      title: payload.title,
      description: payload.description,
      category: payload.category,
      building: payload.building,
      room: payload.room,
      priority: payload.priority,
      status: settings.aiAutoTriage ? 'AI Triaged' : 'Open',
      department: payload.department,
      assignee: 'Pending Dispatch',
      reporterId: activeUser.id,
      reporterName: activeUser.name,
      reporterRole: activeUser.roleLabel,
      upvotes: 1,
      upvotedBy: [activeUser.id],
      aiConfidence: payload.aiConfidence,
      aiSummary: payload.aiSummary,
      attachment: payload.attachment || null,
      createdAt: nowIso,
      updatedAt: nowIso,
      slaTargetHours: payload.slaTargetHours,
      rating: null,
      messages: [
        {
          id: `msg-ai-${Date.now()}`,
          senderId: 'ai-copilot',
          senderName: 'CampusCare AI Engine',
          senderRole: 'AI Triage',
          text: `${payload.aiSummary} Target SLA: ≤ ${payload.slaTargetHours}h.`,
          timestamp: nowIso,
        },
      ],
    };

    setTickets((prev) => [newTicket, ...prev]);
    setActiveView('complaints');
    setSelectedTicketId(newTicket.id);
    pushToast(`Ticket ${newTicket.id} created & triaged to ${newTicket.department}`);
  };

  const handleUpvoteTicket = (ticketId) => {
    if (!activeUser) return;
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        const list = t.upvotedBy || [];
        const hasVoted = list.includes(activeUser.id);
        return {
          ...t,
          upvotes: hasVoted ? Math.max(0, t.upvotes - 1) : t.upvotes + 1,
          upvotedBy: hasVoted ? list.filter((id) => id !== activeUser.id) : [...list, activeUser.id],
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const handleUpdateTicket = (ticketId, updates) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
      )
    );
    if (updates.status) {
      pushToast(`Ticket ${ticketId} marked as ${updates.status}`);
    } else if (updates.rating) {
      pushToast(`Thanks for rating ${ticketId} (${updates.rating}/5 ★)`);
    }
  };

  const handleAddMessage = (ticketId, text) => {
    if (!activeUser) return;
    const nowIso = new Date().toISOString();
    const newMsg = {
      id: `msg-${Date.now()}`,
      senderId: activeUser.id,
      senderName: activeUser.name,
      senderRole: activeUser.roleLabel,
      text,
      timestamp: nowIso,
    };
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, messages: [...(t.messages || []), newMsg], updatedAt: nowIso }
          : t
      )
    );
    pushToast(`Reply posted to ${ticketId}`);
  };

  const handleDeflectIssue = () => {
    const next = incrementDeflections();
    setDeflections(next);
    pushToast('Awesome! Issue marked as resolved via AI Self-Help.');
  };

  const handleCreateDraft = (draft) => {
    setTicketDraft(draft);
    setActiveView('report');
  };

  const handleResetDemo = () => {
    resetAllDemoData();
    setUsers(loadUsers());
    setActiveUserIdState(getActiveUserId());
    setTickets(loadTickets());
    setChatHistory(loadChatHistory());
    setSettings(loadSettings());
    setDeflections(loadDeflections());
    pushToast('Demo workspace & LocalStorage data restored.');
  };

  const handleImportBackup = (parsed) => {
    if (Array.isArray(parsed.tickets)) setTickets(parsed.tickets);
    if (Array.isArray(parsed.users)) setUsers(parsed.users);
    if (Array.isArray(parsed.chatHistory)) setChatHistory(parsed.chatHistory);
    if (parsed.settings) setSettings(parsed.settings);
    if (typeof parsed.deflections === 'number') setDeflections(parsed.deflections);
    pushToast('JSON backup imported into LocalStorage.');
  };

  if (!activeUser) {
    return (
      <AuthScreen
        users={users}
        onLoginUser={handleLoginUser}
        onRegisterUser={handleRegisterUser}
      />
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        user={activeUser}
        openTicketCount={openTicketCount}
        isOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSignOut={handleSignOut}
      />

      <div className="main-wrapper">
        <Topbar
          activeView={activeView}
          user={activeUser}
          users={users}
          onSwitchUser={handleLoginUser}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={setActiveView}
        />

        <main className="page-content">
          {activeView === 'dashboard' && (
            <DashboardView
              user={activeUser}
              tickets={tickets}
              deflections={deflections}
              onNavigate={setActiveView}
              onSelectTicket={setSelectedTicketId}
              onUpvoteTicket={handleUpvoteTicket}
            />
          )}

          {activeView === 'report' && (
            <ReportIssueView
              user={activeUser}
              tickets={tickets}
              initialDraft={ticketDraft}
              onClearDraft={() => setTicketDraft(null)}
              onCreateTicket={handleCreateTicket}
              onUpvoteTicket={handleUpvoteTicket}
              onSelectTicket={setSelectedTicketId}
              onDeflectIssue={handleDeflectIssue}
            />
          )}

          {activeView === 'complaints' && (
            <ComplaintsView
              user={activeUser}
              tickets={tickets}
              onSelectTicket={setSelectedTicketId}
              onUpvoteTicket={handleUpvoteTicket}
              onNavigate={setActiveView}
            />
          )}

          {activeView === 'assistant' && (
            <AiAssistantView
              user={activeUser}
              tickets={tickets}
              chatHistory={chatHistory}
              onUpdateChatHistory={setChatHistory}
              onCreateDraftFromChat={handleCreateDraft}
              onSelectTicket={setSelectedTicketId}
              onNavigate={setActiveView}
            />
          )}

          {activeView === 'knowledge' && (
            <KnowledgeBaseView
              onDeflectIssue={handleDeflectIssue}
              onCreateDraft={handleCreateDraft}
            />
          )}

          {activeView === 'analytics' && (
            <AnalyticsView tickets={tickets} deflections={deflections} />
          )}

          {activeView === 'settings' && (
            <SettingsView
              user={activeUser}
              settings={settings}
              onUpdateSettings={setSettings}
              onResetDemo={handleResetDemo}
              onImportBackup={handleImportBackup}
            />
          )}
        </main>
      </div>

      {selectedTicket && (
        <TicketDetailModal
          ticket={selectedTicket}
          user={activeUser}
          onClose={() => setSelectedTicketId(null)}
          onUpdateTicket={handleUpdateTicket}
          onAddMessage={handleAddMessage}
          onUpvoteTicket={handleUpvoteTicket}
        />
      )}

      {toasts.length > 0 && (
        <div className="toast-container" aria-live="polite">
          {toasts.map((toast) => (
            <div key={toast.id} className="toast">
              <CheckCircle2 size={17} color="#38bdf8" style={{ flexShrink: 0 }} />
              <span>{toast.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
