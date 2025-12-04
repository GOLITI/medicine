import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { reviewsAPI } from '../../services/api';

const DoctorRating = ({ doctorId, showCount = false, size = 'md' }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await reviewsAPI.getDoctorReviews(doctorId);
        const reviews = response.data.results || response.data;
        
        // Calculer les statistiques
        if (reviews.length > 0) {
          const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
          setStats({
            average_rating: avgRating,
            review_count: reviews.length
          });
        } else {
          setStats({
            average_rating: 0,
            review_count: 0
          });
        }
      } catch (error) {
        console.error('Error fetching doctor ratings:', error);
        setStats({
          average_rating: 0,
          review_count: 0
        });
      } finally {
        setLoading(false);
      }
    };

    if (doctorId) {
      fetchStats();
    }
  }, [doctorId]);

  if (loading) {
    return (
      <div className="flex items-center gap-2">
        <div className="loading loading-spinner loading-xs"></div>
        <span className="text-sm text-base-content/60">Chargement...</span>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const { average_rating = 0, review_count = 0 } = stats;

  // Tailles des étoiles
  const starSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  const starSize = starSizes[size] || starSizes.md;

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${starSize} ${
              star <= Math.round(average_rating)
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-base-300'
            }`}
          />
        ))}
      </div>
      {average_rating > 0 && (
        <span className="font-bold text-base-content">
          {average_rating.toFixed(1)}
        </span>
      )}
      {showCount && (
        <span className="text-sm text-base-content/60">
          ({review_count})
        </span>
      )}
    </div>
  );
};

export default DoctorRating;
