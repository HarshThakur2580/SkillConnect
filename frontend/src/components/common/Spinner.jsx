export default function Spinner({ size = 'md', label = 'Loading...' }) {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-[3px]',
    lg: 'h-11 w-11 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <div
        className={`animate-spin rounded-full border-slate-200 border-t-electric-600 ${
          sizes[size] || sizes.md
        }`}
      />
      {label && <p className="text-sm font-medium text-slate-500">{label}</p>}
    </div>
  );
}
