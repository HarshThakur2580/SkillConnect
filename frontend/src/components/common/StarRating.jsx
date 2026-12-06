import { useState } from 'react';
import { Star } from 'lucide-react';

export default function StarRating({
  value = 0,
  onChange,
  readOnly = false,
  size = 'md',
  showValue = false,
}) {
  const [hovered, setHovered] = useState(0);

  const sizeClass = {
    xs: 'h-3.5 w-3.5',
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  }[size] || 'h-5 w-5';

  const activeValue = hovered || value;

  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(activeValue);
        if (readOnly) {
          return (
            <Star
              key={star}
              className={`${sizeClass} ${
                filled ? 'fill-sunlight-400 text-sunlight-400' : 'text-zinc-600'
              }`}
            />
          );
        }

        return (
          <button
            key={star}
            type="button"
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onChange && onChange(star)}
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            className="rounded p-0.5 transition-transform duration-150 hover:scale-125 focus:outline-none"
          >
            <Star
              className={`${sizeClass} transition-colors ${
                filled ? 'fill-sunlight-400 text-sunlight-400' : 'text-zinc-600 hover:text-sunlight-300'
              }`}
            />
          </button>
        );
      })}
      {showValue && (
        <span className="ml-1 text-xs font-semibold text-zinc-300">
          {Number(value || 0).toFixed(1)}
        </span>
      )}
    </div>
  );
}
