import React, { useState, useEffect } from 'react';
import { Star, User, Calendar, MessageSquare, Clock, ThumbsUp } from 'lucide-react';
import LoadingSpinner from '../Common/LoadingSpinner';

const ReviewsList = ({ doctorId }) => {
  const [reviews, setReviews] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReviews();
  }, [doctorId]);

  const fetchReviews = async () => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/appointments/doctors/${doctorId}/reviews/`
      );

      if (!response.ok) {
        throw new Error('Erreur lors du chargement des avis');
      }

      const data = await response.json();
      setReviews(data.reviews);
      setStatistics(data.statistics);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold flex items-center gap-2">
        <MessageSquare className="w-6 h-6 text-primary" />
        Avis des patients ({reviews.length})
      </h3>

      {reviews.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500">Aucun avis pour le moment</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
            >
              {/* En-tête */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                    {review.patient_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {review.patient_name}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Calendar className="w-4 h-4" />
                      {formatDate(review.created_at)}
                    </div>
                  </div>
                </div>

                {/* Badge vérifié */}
                {review.is_verified && (
                  <div className="flex items-center gap-1 bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                    <ThumbsUp className="w-3 h-3" />
                    Vérifié
                  </div>
                )}
              </div>

              {/* Note globale */}
              <div className="flex items-center gap-2 mb-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-5 h-5 ${
                      star <= review.rating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'fill-gray-200 text-gray-200'
                    }`}
                  />
                ))}
                <span className="font-bold text-lg ml-1">{review.rating}/5</span>
              </div>

              {/* Critères détaillés */}
              {(review.punctuality_rating || review.communication_rating) && (
                <div className="flex flex-wrap gap-4 mb-4 text-sm">
                  {review.punctuality_rating && (
                    <div className="flex items-center gap-2 bg-blue-50 px-3 py-1 rounded-full">
                      <Clock className="w-4 h-4 text-blue-600" />
                      <span className="text-gray-700">Ponctualité:</span>
                      <span className="font-semibold text-blue-600">
                        {review.punctuality_rating}/5
                      </span>
                    </div>
                  )}
                  {review.communication_rating && (
                    <div className="flex items-center gap-2 bg-purple-50 px-3 py-1 rounded-full">
                      <MessageSquare className="w-4 h-4 text-purple-600" />
                      <span className="text-gray-700">Communication:</span>
                      <span className="font-semibold text-purple-600">
                        {review.communication_rating}/5
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Commentaire */}
              {review.comment && (
                <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg">
                  {review.comment}
                </p>
              )}

              {/* Consultation date */}
              <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500">
                Consultation du {formatDate(review.appointment_date)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReviewsList;
