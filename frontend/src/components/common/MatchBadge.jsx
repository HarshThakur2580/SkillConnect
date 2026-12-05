import { Sparkles } from 'lucide-react';

export default function MatchBadge({ percentage }) {
  if (percentage === undefined || percentage === null) return null;

  let colorClass = 'bg-white/10 text-zinc-300 ring-1 ring-inset ring-white/15';
  if (percentage >= 75) {
    colorClass = 'bg-sunlight-400/15 text-sunlight-300 ring-1 ring-inset ring-sunlight-400/35';
  } else if (percentage >= 40) {
    colorClass = 'bg-indigo-500/15 text-indigo-300 ring-1 ring-inset ring-indigo-400/30';
  }

  return (
    <span className={`badge ${colorClass}`}>
      <Sparkles className="h-3 w-3" />
      {percentage}% Match
    </span>
  );
}
