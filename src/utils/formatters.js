export function getTimeGreeting(language = 'en') {
  const hour = new Date().getHours();
  if (language === 'ta') {
    if (hour < 12) return 'காலை வணக்கம்! உங்களைச் சுற்றி என்ன நடக்கிறது என்பதைப் பாருங்கள்.';
    if (hour < 17) return 'மதிய வணக்கம்! இன்றைய முக்கிய செய்திகள் மற்றும் வாய்ப்புகள் இங்கே.';
    return 'மாலை வணக்கம்! இன்றைய சுருக்கமான செய்தித் தொகுப்பு.';
  }
  if (hour < 12) return "Good morning! Here's what's happening around you.";
  if (hour < 17) return "Good afternoon! Here's your update on news and opportunities.";
  return "Good evening! Catch up on what matters around you today.";
}

export function formatRelativeTime(isoDate, language = 'en') {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);

  if (language === 'ta') {
    if (mins < 1) return 'இப்போது';
    if (mins < 60) return `${mins} நிமிடம் முன்`;
    if (hours < 24) return `${hours} மணி நேரம் முன்`;
    if (days < 7) return `${days} நாள் முன்`;
    return date.toLocaleDateString('ta-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDate(dateStr) {
  if (!dateStr) return 'Open / Rolling';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function getDeadlineBadge(deadlineStr) {
  if (!deadlineStr) return { label: 'Rolling / Open', tone: 'neutral', isExpired: false };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadline = new Date(deadlineStr);
  deadline.setHours(0, 0, 0, 0);

  const diffDays = Math.round((deadline - today) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: 'Expired', tone: 'expired', isExpired: true };
  if (diffDays === 0) return { label: 'Closes today', tone: 'urgent', isExpired: false };
  if (diffDays <= 5) return { label: `${diffDays}d left`, tone: 'urgent', isExpired: false };
  if (diffDays <= 14) return { label: `${diffDays}d left`, tone: 'soon', isExpired: false };
  return { label: `Due ${formatDate(deadlineStr)}`, tone: 'normal', isExpired: false };
}

export function setPageTitle(title, description) {
  document.title = title ? `${title} | Ooru360` : 'Ooru360 — Your world, in one place.';
  if (description) {
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', description);
  }
}
