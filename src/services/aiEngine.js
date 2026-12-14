import { ISSUE_CATEGORIES } from '../data/seedData.js';

const CATEGORY_RULES = [
  {
    category: 'IT & Wi-Fi',
    keywords: ['wifi', 'wi-fi', 'eduroam', 'internet', 'network', 'dns', 'router', 'hotspot', 'portal', 'login', 'password', 'printer', 'projector', 'hdmi', 'ethernet', 'slow connection', 'disconnect'],
    tips: [
      'Forget and re-join the "eduroam" SSID using your full @campus.edu credentials.',
      'Check if Campus VPN or custom Private DNS is interfering with captive-portal routing.',
      'If a classroom projector/HDMI fails, press the Crestron touch panel "System Reset" button for 5 seconds.',
    ],
  },
  {
    category: 'Safety & Security',
    keywords: ['security', 'safety', 'lock', 'locked', 'keycard', 'badge', 'gate', 'camera', 'cctv', 'emergency', 'fire', 'alarm', 'smoke', 'harassment', 'suspicious', 'dark', 'unsafe', 'theft', 'lost id'],
    tips: [
      'For immediate safety risks or lockouts, call Campus Security 24/7 Dispatch at ext. 4911.',
      'Ensure phone NFC wallets are not held against ID readers when scanning keycards.',
      'Use the SafeRide shuttle between 10:30 PM and 3:00 AM if exterior walkway lighting is out.',
    ],
  },
  {
    category: 'Electrical & Lighting',
    keywords: ['power', 'outlet', 'socket', 'breaker', 'trip', 'tripping', 'light', 'lights', 'lamp', 'flicker', 'flickering', 'dark', 'bulb', 'spark', 'voltage', 'blackout', 'switch'],
    tips: [
      'Do not repeatedly flip a tripped GFCI/breaker—unplug high-draw equipment first.',
      'If an outlet has a small "RESET" button in the center, press it firmly once.',
      'Report any burning smell or visible sparks immediately as Critical priority.',
    ],
  },
  {
    category: 'Facilities & HVAC',
    keywords: ['ac', 'a/c', 'air conditioning', 'hvac', 'heat', 'heating', 'hot', 'cold', 'thermostat', 'vent', 'leak', 'leaking', 'water', 'pipe', 'roof', 'ceiling', 'door', 'window', 'elevator', 'lift'],
    tips: [
      'Press the "Occupy" override button on classroom wall thermostats to wake energy-saving mode.',
      'Check that nearby exterior windows are tightly latched so magnetic HVAC sensors engage.',
      'Place a caution sign or bucket near active ceiling drips and avoid nearby outlets.',
    ],
  },
  {
    category: 'Hostel & Dining',
    keywords: ['hostel', 'dorm', 'residence', 'roommate', 'dining', 'cafeteria', 'mess', 'food', 'laundry', 'washer', 'dryer', 'shower', 'bathroom', 'mattress', 'bed', 'fridge', 'water cooler', 'refill'],
    tips: [
      'Check the Residential Life portal for real-time laundry machine availability before switching floors.',
      'For clogged dorm drains, avoid chemical cleaners—Facilities uses safe hydro-clearing tools.',
      'Dining hygiene or allergen alerts are escalated directly to the Executive Chef within 2 hours.',
    ],
  },
  {
    category: 'Lab Equipment',
    keywords: ['lab', 'oscilloscope', 'microscope', 'centrifuge', 'gpu', 'server', 'workstation', '3d printer', 'fume hood', 'chemical', 'bench', 'soldering', 'matlab', 'software'],
    tips: [
      'Record the asset tag ID (e.g., LAB-204-EQ09) on the side of the instrument for faster repair.',
      'Power down faulty bench equipment at the main switch and tag it "Out of Service".',
      'Check if a backup bench station is unlocked in the adjacent lab bay.',
    ],
  },
  {
    category: 'Academic & Library',
    keywords: ['library', 'book', 'study room', 'exam', 'grade', 'schedule', 'timetable', 'classroom', 'seating', 'whiteboard', 'marker', 'shuttle', 'bus', 'parking'],
    tips: [
      'Study pod reservations auto-release 15 minutes after the slot starts if nobody checks in.',
      'Central Library Quiet Floors (Levels 2 & 3) have extra power towers along the north windows.',
      'Shuttle Blue Line arrives every 8 minutes at the Main Quad stop.',
    ],
  },
  {
    category: 'Cleanliness & Sanitation',
    keywords: ['clean', 'dirty', 'trash', 'garbage', 'spill', 'odor', 'smell', 'restroom', 'toilet', 'soap', 'sanitizer', 'pest', 'ants', 'sweep', 'mop'],
    tips: [
      'High-traffic restrooms are serviced every 90 minutes; urgent bio/spill alerts receive immediate dispatch.',
      'Specify exact floor and nearest room number so Environmental Services can locate the spot quickly.',
    ],
  },
];

const CRITICAL_KEYWORDS = ['fire', 'smoke', 'spark', 'flood', 'gas', 'shock', 'trapped', 'elevator stuck', 'lockout', 'security threat', 'emergency', 'server down', 'chemical spill'];
const HIGH_KEYWORDS = ['broken', 'no power', 'outage', 'cannot access', 'dropping', 'failed', 'tripping', 'leaking', 'urgent', 'exam', 'unresponsive', 'blocked'];
const LOW_KEYWORDS = ['flicker', 'slow', 'request', 'suggestion', 'minor', 'cosmetic', 'squeaky', 'refill', 'marker'];

export function analyzeComplaint({ title = '', description = '', building = '', existingTickets = [] }) {
  const combined = `${title} ${description}`.toLowerCase().trim();

  if (combined.length < 6) {
    return {
      ready: false,
      category: 'IT & Wi-Fi',
      confidence: 0,
      priority: 'Medium',
      priorityReason: 'Enter a few words describing the problem to activate real-time AI triage.',
      department: 'Network Operations Center',
      slaHours: 4,
      tips: [],
      similarTickets: [],
      summary: '',
    };
  }

  // 1. Category classification by weighted keyword hits
  let bestRule = CATEGORY_RULES[0];
  let bestScore = 0;

  for (const rule of CATEGORY_RULES) {
    let score = 0;
    for (const kw of rule.keywords) {
      if (combined.includes(kw)) {
        score += kw.includes(' ') ? 2.2 : 1.3;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  const categoryMeta = ISSUE_CATEGORIES.find((c) => c.id === bestRule.category) || ISSUE_CATEGORIES[0];
  const confidence = bestScore === 0 ? 74 : Math.min(98, Math.round(78 + bestScore * 5.2));

  // 2. Priority prediction
  let priority = 'Medium';
  let priorityReason = 'Standard operational impact; assigned normal SLA routing.';

  if (CRITICAL_KEYWORDS.some((kw) => combined.includes(kw)) || bestRule.category === 'Safety & Security' && combined.includes('unresponsive')) {
    priority = 'Critical';
    priorityReason = 'Detected safety, access-control, or active hazard indicators requiring immediate escalation.';
  } else if (HIGH_KEYWORDS.some((kw) => combined.includes(kw))) {
    priority = 'High';
    priorityReason = 'Disrupts active classes, lab work, or building utilities for multiple campus members.';
  } else if (LOW_KEYWORDS.some((kw) => combined.includes(kw))) {
    priority = 'Low';
    priorityReason = 'Localized or non-blocking issue suitable for scheduled maintenance batching.';
  }

  // 3. Duplicate / related open ticket scan
  const words = combined
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3);

  const similarTickets = existingTickets
    .filter((t) => t.status !== 'Resolved')
    .map((t) => {
      const target = `${t.title} ${t.description} ${t.category}`.toLowerCase();
      let overlap = 0;
      for (const w of words) {
        if (target.includes(w)) overlap += 1;
      }
      if (building && t.building === building) overlap += 1.5;
      if (t.category === bestRule.category) overlap += 1;
      return { ticket: t, overlap };
    })
    .filter((item) => item.overlap >= 2.5)
    .sort((a, b) => b.overlap - a.overlap)
    .slice(0, 2)
    .map((item) => item.ticket);

  return {
    ready: true,
    category: bestRule.category,
    confidence,
    priority,
    priorityReason,
    department: categoryMeta.dept,
    slaHours: priority === 'Critical' ? 1 : priority === 'High' ? Math.min(4, categoryMeta.slaHours) : categoryMeta.slaHours,
    tips: bestRule.tips,
    similarTickets,
    summary: `Auto-classified as ${bestRule.category} (${confidence}% confidence) and routed to ${categoryMeta.dept}.`,
  };
}

export function generateChatResponse({ query, user, tickets }) {
  const q = query.trim();
  const lower = q.toLowerCase();

  // Check if user mentioned a specific ticket ID like CC-1048
  const idMatch = q.match(/cc-\d{3,5}/i);
  if (idMatch) {
    const id = idMatch[0].toUpperCase();
    const found = tickets.find((t) => t.id.toUpperCase() === id);
    if (found) {
      return {
        text: `**Ticket ${found.id}: ${found.title}**\n• **Status:** ${found.status} (${found.priority} Priority)\n• **Location:** ${found.building} — ${found.room || 'General Area'}\n• **Assigned To:** ${found.assignee} (${found.department})\n• **AI Summary:** ${found.aiSummary || 'Pending technician notes.'}`,
        action: { type: 'view_ticket', label: `Open ${found.id} Details`, ticketId: found.id },
      };
    }
    return {
      text: `I couldn't find an active ticket matching \`${id}\` in your local campus store. Would you like to check all complaints or submit a new one?`,
      action: { type: 'navigate', label: 'Browse All Complaints', view: 'complaints' },
    };
  }

  // My tickets / status query
  if (lower.includes('my ticket') || lower.includes('my complaint') || lower.includes('status')) {
    const mine = tickets.filter((t) => t.reporterId === user.id);
    const active = mine.filter((t) => t.status !== 'Resolved');
    if (mine.length === 0) {
      return {
        text: `You haven't filed any complaints yet under **${user.name}**. If you notice a campus issue, describe it here and I can create a ticket for you!`,
      };
    }
    const lines = active.slice(0, 3).map((t) => `• \`${t.id}\` — **${t.title}** (${t.status})`).join('\n');
    return {
      text: `You have **${mine.length} total tickets** (${active.length} active, ${mine.length - active.length} resolved):\n${lines || 'All your reported issues are currently resolved!'}`,
      action: { type: 'navigate', label: 'View My Complaints', view: 'complaints' },
    };
  }

  // Library / Shuttle / Hours / Emergency
  if (lower.includes('library') && (lower.includes('hour') || lower.includes('open') || lower.includes('time'))) {
    return {
      text: '**Central Library & Learning Commons Hours:**\n• Mon–Thu: 7:30 AM – 1:00 AM (24/7 Exam Week Access on Level 1)\n• Fri–Sat: 8:00 AM – 10:00 PM\n• Sun: 10:00 AM – 12:00 AM\n\nSilent Study Zones are on Floors 2 & 3. Group pods can be booked at the Level 1 kiosks.',
    };
  }

  if (lower.includes('shuttle') || lower.includes('bus') || lower.includes('transport')) {
    return {
      text: '**Campus Shuttle & SafeRide Schedule:**\n• **Blue Line (Quad ↔ North/South Halls):** Every 8 mins (7:00 AM – 10:30 PM)\n• **Express Loop (Parking Hub ↔ Labs):** Every 12 mins (7:30 AM – 7:00 PM)\n• **SafeRide Night Van:** On-demand 10:30 PM – 3:00 AM via Security Ext. 4911.',
    };
  }

  if (lower.includes('emergency') || lower.includes('security desk') || lower.includes('helpline')) {
    return {
      text: '**24/7 Campus Emergency & Support Contacts:**\n• Campus Security Dispatch: **ext. 4911** (or 911 for medical/fire)\n• After-Hours Residence Lockout: **ext. 4200**\n• IT Helpdesk Emergency Line: **ext. 4357**\n\nIf there is an active physical hazard, please call Security immediately before submitting a digital ticket.',
    };
  }

  // Problem detection -> analyze with AI engine and offer instant ticket creation
  const analysis = analyzeComplaint({
    title: q,
    description: q,
    building: user.location,
    existingTickets: tickets,
  });

  if (analysis.confidence >= 80 && q.length > 14) {
    const tipsText = analysis.tips.map((t, i) => `${i + 1}. ${t}`).join('\n');
    const dupText =
      analysis.similarTickets.length > 0
        ? `\n\n⚠️ **Heads up:** There is already a similar active ticket (\`${analysis.similarTickets[0].id}\`: *${analysis.similarTickets[0].title}*). You can upvote it instead of creating a duplicate!`
        : '';

    return {
      text: `I analyzed your issue as **${analysis.category}** (${analysis.confidence}% match) • Suggested Priority: **${analysis.priority}**.\n\n**Try these instant self-help steps first:**\n${tipsText}${dupText}\n\nStill not resolved? Click below to pre-fill an official complaint routed directly to **${analysis.department}**.`,
      action: {
        type: 'create_ticket',
        label: `Create ${analysis.category} Ticket`,
        draft: {
          title: q.length > 72 ? `${q.slice(0, 69)}...` : q,
          description: q,
          category: analysis.category,
          priority: analysis.priority,
          building: user.location || 'Academic Block B (Computer Science)',
        },
      },
    };
  }

  return {
    text: "I'm ready to help! You can:\n• **Describe a campus problem** (e.g., *\"Wi-Fi keeps dropping in Block B\"* or *\"AC broken in Library\"*) for instant troubleshooting & auto-ticket creation.\n• **Ask about a ticket** by ID (e.g., `CC-1048`) or type `my tickets`.\n• **Check campus services** like library hours, shuttle schedules, or emergency contacts.",
  };
}

export function suggestAdminReply(ticket) {
  const dept = ticket.department || 'Campus Operations';
  if (ticket.status === 'Open' || ticket.status === 'AI Triaged') {
    return `Thank you for reporting this to ${dept}. We have verified the location (${ticket.building}${ticket.room ? `, ${ticket.room}` : ''}) and scheduled a technician within our ${ticket.slaTargetHours}-hour SLA window. We'll post an update once work begins.`;
  }
  if (ticket.status === 'In Progress') {
    return `Update from ${dept}: Our technician is actively working on ${ticket.id} at ${ticket.building}. Temporary mitigation is in place while final checks complete.`;
  }
  return `This issue has been resolved and verified by ${dept}. Please rate your resolution experience or reopen the ticket if the problem recurs.`;
}
