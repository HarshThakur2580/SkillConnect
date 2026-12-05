import { getInitials, resolveMediaUrl } from '../../utils/constants';

export default function Avatar({ src, name, size = 'md', className = '' }) {
  const sizes = {
    xs: 'h-7 w-7 text-xs',
    sm: 'h-9 w-9 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-16 w-16 text-lg',
    xl: 'h-24 w-24 text-2xl',
  };

  const resolved = resolveMediaUrl(src);

  if (resolved) {
    return (
      <img
        src={resolved}
        alt={name || 'User avatar'}
        className={`rounded-full object-cover ring-2 ring-white/20 ${sizes[size] || sizes.md} ${className}`}
      />
    );
  }

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 via-violet-600 to-amber-400 font-semibold text-white ring-2 ring-white/20 ${
        sizes[size] || sizes.md
      } ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
