import { Sparkles } from 'lucide-react';

export default function MatchBadge({ percentage }) {
  if (percentage === undefined || percentage === null) return null;

  let colorClass = 'bg-slate-100 text-slate-700';
  if (percentage >= 75) {
    colorClass = 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-600/20';
  } else if (percentage >= 40) {
    colorClass = 'bg-electric-50 text-electric-700 ring-1 ring-inset ring-electric-600/20';
  }

  return (
    <span className={`badge ${colorClass}`}>
      <Sparkles className="h-3 w-3" />
      {percentage}% Match
    </span>
  );
}
