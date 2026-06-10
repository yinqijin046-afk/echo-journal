import { X } from 'lucide-react';

interface TagProps {
  label: string;
  onRemove?: () => void;
  color?: string;
  size?: 'sm' | 'md';
}

export function Tag({ label, onRemove, color = 'primary', size = 'sm' }: TagProps) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary-50 text-primary-700',
    book: 'bg-indigo-50 text-indigo-700',
    movie: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700',
    music: 'bg-emerald-50 text-emerald-700',
    note: 'bg-pink-50 text-pink-700',
    gray: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400',
  };

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${colorClasses[color] || colorClasses.primary} ${sizeClasses}`}
    >
      {label}
      {onRemove && (
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="p-0.5 rounded-full hover:bg-black/10 transition-colors cursor-pointer"
        >
          <X size={10} />
        </button>
      )}
    </span>
  );
}
