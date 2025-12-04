import React, { useState } from 'react';
import { Star, Send, CheckCircle, Clock, MessageSquare, AlertCircle, X } from 'lucide-react';
import LoadingSpinner from '../Common/LoadingSpinner';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ReviewForm = ({ appointment, appointmentId, doctorName, doctorSpecialty, onSuccess, onCancel, onClose }) => {
  // Support pour les deux formats : appointment complet OU props séparées
  const apptId = appointment?.id || appointmentId;
  const docName = appointment?.doctor_name 
    || doctorName 
    || (appointment?.doctor?.user ? `${appointment.doctor.user.first_name} ${appointment.doctor.user.last_name}` : 'Médecin');
  const docSpecialty = appointment?.doctor_specialty 
    || doctorSpecialty 
    || appointment?.doctor?.specialty 
    || 'Médecin';
  const apptDate = appointment?.appointment_date || new Date().toISOString();
  
  const [formData, setFormData] = useState({
    rating: 0,
    comment: '',
    punctuality_rating: 0,
    communication_rating: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hoveredRating, setHoveredRating] = useState(0);
  const [hoveredPunctuality, setHoveredPunctuality] = useState(0);
  const [hoveredCommunication, setHoveredCommunication] = useState(0);
  
  // Gérer les callbacks (onClose ou onCancel)
  const handleClose = onClose || onCancel;

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.rating === 0) {
      setError('Veuillez donner une note globale');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Préparer les données en excluant les notes optionnelles à 0
      const reviewData = {
        appointment: apptId,
        rating: formData.rating,
        comment: formData.comment,
      };
      
      // Ajouter les notes optionnelles seulement si elles sont > 0
      if (formData.punctuality_rating > 0) {
        reviewData.punctuality_rating = formData.punctuality_rating;
      }
      if (formData.communication_rating > 0) {
        reviewData.communication_rating = formData.communication_rating;
      }

      const response = await api.post(
        `/appointments/${apptId}/review/`,
        reviewData
      );

      toast.success('Merci pour votre avis !');
      onSuccess(response.data);
    } catch (err) {
      console.error('Review submission error:', err);
      const errorMessage = err.response?.data?.error 
        || err.response?.data?.detail
        || err.response?.data?.message
        || err.message 
        || 'Erreur lors de la création de l\'avis';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const StarRating = ({ value, onChange, hoveredValue, onHover, label }) => (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-base-content">{label}</label>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            onMouseEnter={() => onHover(star)}
            onMouseLeave={() => onHover(0)}
            className="transition-transform hover:scale-110 cursor-pointer"
          >
            <Star
              className={`w-8 h-8 ${
                star <= (hoveredValue || value)
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'fill-base-300 text-base-300'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Informations du RDV */}
      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl p-4 border-2 border-primary/20">
        <p className="text-sm text-base-content/60 mb-1">Consultation avec</p>
        <p className="font-bold text-lg text-base-content">Dr. {docName}</p>
        <p className="text-sm text-primary font-medium">{docSpecialty}</p>
        <p className="text-xs text-base-content/50 mt-2">
          {new Date(apptDate).toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Note globale */}
        <div>
          <StarRating
            value={formData.rating}
            onChange={(rating) => setFormData({ ...formData, rating })}
            hoveredValue={hoveredRating}
            onHover={setHoveredRating}
            label="Note globale *"
          />
          {formData.rating > 0 && (
            <p className="text-sm text-base-content/70 mt-2">
              {formData.rating === 5 && '🌟 Excellent !'}
              {formData.rating === 4 && '😊 Très bien'}
              {formData.rating === 3 && '👍 Bien'}
              {formData.rating === 2 && '😐 Moyen'}
              {formData.rating === 1 && '😞 Décevant'}
            </p>
          )}
        </div>

        {/* Critères détaillés */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <StarRating
            value={formData.punctuality_rating}
            onChange={(punctuality_rating) =>
              setFormData({ ...formData, punctuality_rating })
            }
            hoveredValue={hoveredPunctuality}
            onHover={setHoveredPunctuality}
            label={
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Ponctualité
              </span>
            }
          />
          <StarRating
            value={formData.communication_rating}
            onChange={(communication_rating) =>
              setFormData({ ...formData, communication_rating })
            }
            hoveredValue={hoveredCommunication}
            onHover={setHoveredCommunication}
            label={
              <span className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Communication
              </span>
            }
          />
        </div>

        {/* Commentaire */}
        <div>
          <label className="block text-sm font-medium text-base-content mb-2">
            Votre commentaire (optionnel)
          </label>
          <textarea
            value={formData.comment}
            onChange={(e) =>
              setFormData({ ...formData, comment: e.target.value })
            }
            rows={4}
            maxLength={1000}
            className="textarea textarea-bordered w-full focus:textarea-primary resize-none"
            placeholder="Partagez votre expérience avec ce médecin..."
          />
          <p className="text-xs text-base-content/50 mt-1 text-right">
            {formData.comment.length}/1000 caractères
          </p>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle className="h-5 w-5" />
            <span>{error}</span>
          </div>
        )}

        {/* Boutons */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={handleClose}
            className="btn btn-outline btn-error flex-1 hover:bg-error hover:text-white hover:border-error"
            disabled={loading}
          >
            <X className="w-5 h-5" />
            Annuler
          </button>
          <button
            type="submit"
            className="btn btn-primary flex-1 gap-2 hover:bg-primary-focus disabled:cursor-not-allowed"
            disabled={loading || formData.rating === 0}
          >
            {loading ? (
              <>
                <LoadingSpinner size="small" />
                Envoi en cours...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Publier l'avis
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReviewForm;
