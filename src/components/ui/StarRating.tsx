import { Star } from 'lucide-react';
import { useState } from 'react';

interface StarRatingProps {
  value?: number;
  onChange?: (value: number) => void;
  size?: number;
  readonly?: boolean;
}

export function StarRating({ value = 0, onChange, size = 20, readonly = false }: StarRatingProps) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          className={`cursor-pointer disabled:cursor-default transition-colors ${readonly ? '' : 'hover:scale-110'} ${star <= (hover || value) ? 'text-amber-400' : 'text-gray-300'}`}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => !readonly && setHover(0)}
          onClick={() => onChange?.(star === value && !readonly ? 0 : star)}
        >
          <Star size={size} fill={star <= (hover || value) ? 'currentColor' : 'none'} />
        </button>
      ))}
    </div>
  );
}
