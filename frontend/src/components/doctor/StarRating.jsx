import React from 'react';
import { Star } from 'lucide-react';

/**
 * Composant simple pour afficher les étoiles de notation
 * Utilise les données déjà chargées (pas d'appel API supplémentaire)
 */
const StarRating = ({ 
  rating = 0, 
  reviewCount = 0, 
  showCount = false, 
  size = 'md',
  className = '' 
}) => {
  // Tailles des étoiles
  const starSizes = {
    xs: 'h-3 w-3',
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  };

  const starSize = starSizes[size] || starSizes.md;

  // Si pas de reviews, afficher "Nouveau" au lieu de 0 étoile
  if (reviewCount === 0) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`${starSize} text-base-300`}
            />
          ))}
        </div>
        <span className="text-sm text-base-content/50 italic">
          Nouveau
        </span>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${starSize} ${
              star <= Math.round(rating)
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-base-300'
            }`}
          />
        ))}
      </div>
      <span className="font-bold text-base-content">
        {rating.toFixed(1)}
      </span>
      {showCount && (
        <span className="text-sm text-base-content/60">
          ({reviewCount} {reviewCount > 1 ? 'avis' : 'avis'})
        </span>
      )}
    </div>
  );
};

export default StarRating;
