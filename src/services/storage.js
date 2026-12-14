import { DEMO_USERS, INITIAL_TICKETS } from '../data/seedData.js';

const KEYS = {
  USERS: 'campuscare_v1_users',
  CURRENT_USER_ID: 'campuscare_v1_active_user_id',
  TICKETS: 'campuscare_v1_tickets',
  CHAT_HISTORY: 'campuscare_v1_chat_history',
  SETTINGS: 'campuscare_v1_settings',
  DEFLECTIONS: 'campuscare_v1_ai_deflections',
};

const DEFAULT_SETTINGS = {
  emailNotifications: true,
  aiAutoTriage: true,
  compactTables: false,
  defaultBuilding: 'Academic Block B (Computer Science)',
};

const DEFAULT_CHAT = [
  {
    id: 'welcome-1',
    role: 'ai',
    text: "Hello! I'm **CampusCare AI**, your 24/7 Smart Campus Problem Solver. Ask me to troubleshoot Wi-Fi, check ticket status (e.g. `CC-1048`), find campus facilities info, or describe any campus issue and I'll auto-draft a prioritized ticket for you.",
    timestamp: new Date().toISOString(),
  },
];

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function initializeStore() {
  if (!localStorage.getItem(KEYS.USERS)) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(DEMO_USERS));
  }
  if (!localStorage.getItem(KEYS.TICKETS)) {
    localStorage.setItem(KEYS.TICKETS, JSON.stringify(INITIAL_TICKETS));
  }
  if (!localStorage.getItem(KEYS.CURRENT_USER_ID)) {
    localStorage.setItem(KEYS.CURRENT_USER_ID, DEMO_USERS[0].id);
  }
  if (!localStorage.getItem(KEYS.CHAT_HISTORY)) {
    localStorage.setItem(KEYS.CHAT_HISTORY, JSON.stringify(DEFAULT_CHAT));
  }
  if (!localStorage.getItem(KEYS.SETTINGS)) {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
  }
  if (!localStorage.getItem(KEYS.DEFLECTIONS)) {
    localStorage.setItem(KEYS.DEFLECTIONS, JSON.stringify(14));
  }
}

export function loadUsers() {
  return safeParse(localStorage.getItem(KEYS.USERS), DEMO_USERS);
}

export function saveUsers(users) {
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
}

export function getActiveUserId() {
  return localStorage.getItem(KEYS.CURRENT_USER_ID);
}

export function setActiveUserId(userId) {
  if (userId) {
    localStorage.setItem(KEYS.CURRENT_USER_ID, userId);
  } else {
    localStorage.removeItem(KEYS.CURRENT_USER_ID);
  }
}

export function loadTickets() {
  return safeParse(localStorage.getItem(KEYS.TICKETS), INITIAL_TICKETS);
}

export function saveTickets(tickets) {
  localStorage.setItem(KEYS.TICKETS, JSON.stringify(tickets));
}

export function loadChatHistory() {
  return safeParse(localStorage.getItem(KEYS.CHAT_HISTORY), DEFAULT_CHAT);
}

export function saveChatHistory(messages) {
  localStorage.setItem(KEYS.CHAT_HISTORY, JSON.stringify(messages));
}

export function loadSettings() {
  return safeParse(localStorage.getItem(KEYS.SETTINGS), DEFAULT_SETTINGS);
}

export function saveSettings(settings) {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export function loadDeflections() {
  return safeParse(localStorage.getItem(KEYS.DEFLECTIONS), 14);
}

export function incrementDeflections() {
  const next = loadDeflections() + 1;
  localStorage.setItem(KEYS.DEFLECTIONS, JSON.stringify(next));
  return next;
}

export function resetAllDemoData() {
  localStorage.setItem(KEYS.USERS, JSON.stringify(DEMO_USERS));
  localStorage.setItem(KEYS.TICKETS, JSON.stringify(INITIAL_TICKETS));
  localStorage.setItem(KEYS.CURRENT_USER_ID, DEMO_USERS[0].id);
  localStorage.setItem(KEYS.CHAT_HISTORY, JSON.stringify(DEFAULT_CHAT));
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
  localStorage.setItem(KEYS.DEFLECTIONS, JSON.stringify(14));
}

export function exportFullBackup() {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: 'AI CampusCare',
    users: loadUsers(),
    tickets: loadTickets(),
    chatHistory: loadChatHistory(),
    settings: loadSettings(),
    deflections: loadDeflections(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ai-campuscare-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportTicketsCsv(tickets) {
  const headers = ['ID', 'Title', 'Category', 'Building', 'Room', 'Priority', 'Status', 'Department', 'Assignee', 'Reporter', 'Upvotes', 'CreatedAt'];
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const rows = tickets.map((t) =>
    [t.id, t.title, t.category, t.building, t.room, t.priority, t.status, t.department, t.assignee, t.reporterName, t.upvotes, t.createdAt]
      .map(escape)
      .join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `campuscare-tickets-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
