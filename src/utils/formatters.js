export function formatRelativeTime(isoString) {
  if (!isoString) return 'Just now';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function getStatusBadgeClass(status) {
  switch (status) {
    case 'Open':
      return 'badge badge-open';
    case 'AI Triaged':
      return 'badge badge-triaged';
    case 'In Progress':
      return 'badge badge-progress';
    case 'Resolved':
      return 'badge badge-resolved';
    default:
      return 'badge badge-open';
  }
}

export function getPriorityBadgeClass(priority) {
  switch (priority) {
    case 'Critical':
      return 'badge badge-critical';
    case 'High':
      return 'badge badge-high';
    case 'Medium':
      return 'badge badge-medium';
    case 'Low':
    default:
      return 'badge badge-low';
  }
}
