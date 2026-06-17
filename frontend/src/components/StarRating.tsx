import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '../lib/utils';

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  readOnly?: boolean;
  onRate?: (rating: number) => void;
  size?: number;
}

export function StarRating({ rating, maxStars = 5, readOnly = false, onRate, size = 24 }: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState(0);

  return (
    <div className="flex items-center space-x-1" onMouseLeave={() => setHoverRating(0)}>
      {Array.from({ length: maxStars }, (_, i) => i + 1).map((star) => {
        const fill = hoverRating ? star <= hoverRating : star <= Math.round(rating);
        return (
          <Star
            key={star}
            size={size}
            className={cn(
              "transition-colors",
              readOnly ? "cursor-default" : "cursor-pointer",
              fill ? "fill-yellow-400 text-yellow-400" : "text-gray-300 dark:text-gray-600"
            )}
            onMouseEnter={() => !readOnly && setHoverRating(star)}
            onClick={() => !readOnly && onRate && onRate(star)}
          />
        );
      })}
    </div>
  );
}
