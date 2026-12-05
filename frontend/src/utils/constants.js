export const PROJECT_CATEGORIES = [
  'Web Development',
  'Mobile App',
  'AI & Machine Learning',
  'Data Science',
  'Blockchain & Web3',
  'IoT & Hardware',
  'Cybersecurity',
  'Game Development',
  'Hackathon',
  'Startup MVP',
  'Academic Research',
  'Open Source',
];

export const TEAM_ROLES = [
  'Team Leader',
  'Frontend Developer',
  'Backend Developer',
  'Full-Stack Developer',
  'UI/UX Designer',
  'Database Developer',
  'ML Engineer',
  'Mobile Developer',
  'DevOps Engineer',
  'Researcher',
];

export const SKILL_PROFICIENCIES = ['Beginner', 'Intermediate', 'Advanced'];

export const YEARS_OF_STUDY = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year', 'Graduate'];

export const PROJECT_STATUSES = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'closed', label: 'Closed' },
];

export const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'open':
    case 'active':
    case 'accepted':
      return 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-600/20';
    case 'in_progress':
    case 'pending':
      return 'bg-electric-50 text-electric-700 ring-1 ring-inset ring-electric-600/20';
    case 'completed':
      return 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/20';
    case 'rejected':
    case 'suspended':
    case 'closed':
    case 'cancelled':
      return 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20';
    default:
      return 'bg-slate-100 text-slate-700';
  }
};

export const formatStatusLabel = (status = '') =>
  status
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

export const resolveMediaUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const base = (import.meta.env.VITE_SOCKET_URL || '').replace(/\/$/, '');
  return base ? `${base}${url}` : url;
};

export const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return 'SC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};
